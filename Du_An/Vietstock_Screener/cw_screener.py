import datetime
import math
import os
import shutil
import sys
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass

import numpy as np
import openpyxl
import pandas as pd
import requests
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from scipy.optimize import brentq
from scipy.stats import norm

sys.stdout.reconfigure(encoding="utf-8")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PRO_EXCEL_PATH = os.path.join(BASE_DIR, "Bo_Loc_Co_Phieu_Vietstock_Khung_Tieu_Chi_PRO.xlsx")
OUT_EXCEL_NAME = "Bo_Loc_Chung_Quyen_PRO.xlsx"
OUT_EXCEL_PATH = os.path.join(BASE_DIR, OUT_EXCEL_NAME)
DOWNLOADS_DIR = os.path.join(os.path.expanduser("~"), "Downloads")
OUT_DOWNLOADS_PATH = os.path.join(DOWNLOADS_DIR, OUT_EXCEL_NAME)

RISK_FREE_RATE = 0.045  # Lãi suất phi rủi ro tham chiếu 4.5%/năm
DIVIDEND_YIELD = 0.0
MIN_HV_FLOOR = 0.22
DEFAULT_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    )
}

ISSUER_SCORES: dict[str, float] = {
    "SSI": 10.0,
    "HSC": 9.5,
    "ACBS": 9.0,
    "VNDS": 8.5,
    "VND": 8.5,
    "VPBANKS": 8.5,
    "MBS": 8.5,
    "VIETCAP": 8.5,
    "BSC": 8.0,
    "KIS": 7.5,
    "TCBS": 7.5,
    "KAFI": 7.0,
    "LPBS": 6.5,
    "PHS": 6.0,
    "PINETREE": 6.0,
    "MSVN": 6.0,
    "SSV": 6.0,
}


@dataclass(frozen=True)
class BlackScholesMetrics:
    """Container for Black-Scholes-Merton call warrant analytics."""

    fair_price: float
    intrinsic_value: float
    time_value: float
    implied_vol: float | None
    iv_hv_ratio: float | None
    mispricing_pct: float | None
    unit_delta: float
    cw_delta: float
    cw_gamma: float
    theta_per_day: float
    theta_pct_day: float
    vega_1pct: float
    effective_gearing: float


def parse_conversion_ratio(ratio_str: object) -> float:
    """Parse conversion ratio formatted as 'a:b' into shares per warrant denominator."""
    if not ratio_str:
        return 1.0
    text = str(ratio_str).strip().replace(",", ".")
    if ":" in text:
        parts = text.split(":")
        try:
            num = float(parts[0])
            den = float(parts[1])
            return num / den if den > 0 else 1.0
        except ValueError:
            return 1.0
    try:
        val = float(text)
        return val if val > 0 else 1.0
    except ValueError:
        return 1.0


def parse_date_flexible(date_str: object) -> datetime.date | None:
    """Parse DD/MM/YYYY or YYYYMMDD date strings into a date object."""
    if not date_str:
        return None
    text = str(date_str).strip()
    for fmt in ("%d/%m/%Y", "%Y%m%d", "%Y-%m-%d"):
        try:
            return datetime.datetime.strptime(text, fmt).date()
        except ValueError:
            continue
    return None


def bs_call_price(
    spot: float,
    strike: float,
    t_years: float,
    r: float,
    sigma: float,
    cr: float,
    q: float = 0.0,
) -> float:
    """Compute theoretical European Call Covered Warrant price in VND."""
    if spot <= 0 or strike <= 0 or cr <= 0:
        return 0.0
    if t_years <= 1e-6 or sigma <= 1e-6:
        return max(0.0, spot - strike) / cr
    sqrt_t = math.sqrt(t_years)
    d1 = (math.log(spot / strike) + (r - q + 0.5 * sigma * sigma) * t_years) / (sigma * sqrt_t)
    d2 = d1 - sigma * sqrt_t
    val = (spot * math.exp(-q * t_years) * norm.cdf(d1) - strike * math.exp(-r * t_years) * norm.cdf(d2)) / cr
    return float(max(0.0, val))


def solve_implied_vol(
    mkt_price: float,
    spot: float,
    strike: float,
    t_years: float,
    r: float,
    cr: float,
    q: float = 0.0,
) -> float | None:
    """Invert Black-Scholes formula via Brent's method to obtain Implied Volatility."""
    if mkt_price <= 0 or spot <= 0 or strike <= 0 or t_years <= 1e-6 or cr <= 0:
        return None
    lower_bound = max(0.0, spot * math.exp(-q * t_years) - strike * math.exp(-r * t_years)) / cr
    if mkt_price <= lower_bound + 1e-6:
        return None

    def obj(vol: float) -> float:
        return bs_call_price(spot, strike, t_years, r, vol, cr, q) - mkt_price

    try:
        low_val = obj(0.01)
        high_val = obj(3.00)
        if low_val * high_val > 0:
            return None
        return float(brentq(obj, 0.01, 3.00, xtol=1e-5, maxiter=100))
    except Exception:
        return None


def compute_bsm_metrics(
    mkt_price: float,
    spot: float,
    strike: float,
    t_years: float,
    cr: float,
    hv60: float,
) -> BlackScholesMetrics:
    """Calculate fair value, implied vol, Greeks, and effective gearing."""
    intrinsic = max(0.0, spot - strike) / cr if cr > 0 else 0.0
    time_value = max(0.0, mkt_price - intrinsic)
    sigma_ref = max(hv60, MIN_HV_FLOOR)
    fair_price = bs_call_price(spot, strike, t_years, RISK_FREE_RATE, sigma_ref, cr, DIVIDEND_YIELD)
    iv = solve_implied_vol(mkt_price, spot, strike, t_years, RISK_FREE_RATE, cr, DIVIDEND_YIELD)
    iv_hv_ratio = (iv / sigma_ref) if (iv is not None and sigma_ref > 0) else None
    mispricing_pct = ((fair_price - mkt_price) / mkt_price) if mkt_price > 0 else None

    sigma_greek = iv if (iv is not None and 0.05 <= iv <= 2.5) else sigma_ref
    if t_years > 1e-6 and spot > 0 and strike > 0 and sigma_greek > 1e-6:
        sqrt_t = math.sqrt(t_years)
        d1 = (
            math.log(spot / strike) + (RISK_FREE_RATE - DIVIDEND_YIELD + 0.5 * sigma_greek**2) * t_years
        ) / (sigma_greek * sqrt_t)
        d2 = d1 - sigma_greek * sqrt_t
        nd1 = float(norm.cdf(d1))
        pdf_d1 = float(norm.pdf(d1))

        unit_delta = math.exp(-DIVIDEND_YIELD * t_years) * nd1
        cw_delta = unit_delta / cr
        cw_gamma = (math.exp(-DIVIDEND_YIELD * t_years) * pdf_d1) / (cr * spot * sigma_greek * sqrt_t)
        theta_annual = (
            -(spot * math.exp(-DIVIDEND_YIELD * t_years) * pdf_d1 * sigma_greek) / (2.0 * sqrt_t)
            - RISK_FREE_RATE * strike * math.exp(-RISK_FREE_RATE * t_years) * float(norm.cdf(d2))
        ) / cr
        theta_per_day = theta_annual / 365.0
        vega_1pct = (spot * math.exp(-DIVIDEND_YIELD * t_years) * pdf_d1 * sqrt_t * 0.01) / cr
    else:
        unit_delta = 1.0 if spot > strike else 0.0
        cw_delta = unit_delta / cr
        cw_gamma = 0.0
        theta_per_day = 0.0
        vega_1pct = 0.0

    theta_pct_day = (abs(theta_per_day) / mkt_price) if mkt_price > 0 else 0.0
    effective_gearing = (cw_delta * spot / mkt_price) if mkt_price > 0 else 0.0

    return BlackScholesMetrics(
        fair_price=fair_price,
        intrinsic_value=intrinsic,
        time_value=time_value,
        implied_vol=iv,
        iv_hv_ratio=iv_hv_ratio,
        mispricing_pct=mispricing_pct,
        unit_delta=unit_delta,
        cw_delta=cw_delta,
        cw_gamma=cw_gamma,
        theta_per_day=theta_per_day,
        theta_pct_day=theta_pct_day,
        vega_1pct=vega_1pct,
        effective_gearing=effective_gearing,
    )


def fetch_ssi_cw_and_hose() -> tuple[list[dict], dict[str, dict]]:
    """Fetch live covered warrants and HOSE underlying prices from SSI iBoard."""
    session = requests.Session()
    r_cw = session.get("https://iboard-query.ssi.com.vn/stock/type/w/hose", headers=DEFAULT_HEADERS, timeout=15)
    r_cw.raise_for_status()
    cw_data = r_cw.json().get("data", [])

    r_hose = session.get("https://iboard-query.ssi.com.vn/stock/exchange/hose", headers=DEFAULT_HEADERS, timeout=15)
    r_hose.raise_for_status()
    hose_list = r_hose.json().get("data", [])
    hose_map = {item["stockSymbol"]: item for item in hose_list if "stockSymbol" in item}
    return cw_data, hose_map


def fetch_underlying_technicals(symbol: str) -> tuple[str, dict[str, float]]:
    """Fetch 180D daily OHLCV from Entrade and compute HV20/60/90, RSI14, SMA20/50."""
    now_ts = int(datetime.datetime.now().timestamp())
    start_ts = now_ts - 185 * 86400
    url = (
        f"https://services.entrade.com.vn/chart-api/v2/ohlcs/stock"
        f"?from={start_ts}&to={now_ts}&symbol={symbol}&resolution=1D"
    )
    metrics = {
        "hv20": 0.30,
        "hv60": 0.30,
        "hv90": 0.30,
        "rsi14": 50.0,
        "sma20": 0.0,
        "sma50": 0.0,
        "ret_20d": 0.0,
    }
    try:
        r = requests.get(url, headers=DEFAULT_HEADERS, timeout=8)
        if r.status_code != 200:
            return symbol, metrics
        closes = r.json().get("c", [])
        if len(closes) < 25:
            return symbol, metrics
        prices = np.array(closes, dtype=float) * 1000.0
        log_rets = np.diff(np.log(prices))

        if len(log_rets) >= 20:
            metrics["hv20"] = float(np.std(log_rets[-20:], ddof=1) * math.sqrt(252))
            metrics["ret_20d"] = float(prices[-1] / prices[-21] - 1.0)
        if len(log_rets) >= 60:
            metrics["hv60"] = float(np.std(log_rets[-60:], ddof=1) * math.sqrt(252))
        else:
            metrics["hv60"] = metrics["hv20"]
        if len(log_rets) >= 90:
            metrics["hv90"] = float(np.std(log_rets[-90:], ddof=1) * math.sqrt(252))
        else:
            metrics["hv90"] = metrics["hv60"]

        metrics["sma20"] = float(np.mean(prices[-20:]))
        metrics["sma50"] = float(np.mean(prices[-50:])) if len(prices) >= 50 else metrics["sma20"]

        # Wilder-style simple RSI14
        diffs = np.diff(prices[-15:])
        gains = np.where(diffs > 0, diffs, 0.0)
        losses = np.where(diffs < 0, -diffs, 0.0)
        avg_gain = float(np.mean(gains))
        avg_loss = float(np.mean(losses))
        if avg_loss == 0:
            metrics["rsi14"] = 100.0 if avg_gain > 0 else 50.0
        else:
            rs = avg_gain / avg_loss
            metrics["rsi14"] = float(100.0 - (100.0 / (1.0 + rs)))
    except Exception:
        pass
    return symbol, metrics


def load_underlying_fundamentals() -> dict[str, dict]:
    """Load fundamental metrics and institutional scores from the PRO stock screener."""
    if not os.path.exists(PRO_EXCEL_PATH):
        return {}
    wb = openpyxl.load_workbook(PRO_EXCEL_PATH, data_only=True)
    result: dict[str, dict] = {}

    if "Danh_Gia_Toan_Bo_CP" in wb.sheetnames:
        ws = wb["Danh_Gia_Toan_Bo_CP"]
        headers = [ws.cell(1, c).value for c in range(1, ws.max_column + 1)]
        idx_map = {h: i for i, h in enumerate(headers) if h}
        for r in range(2, ws.max_row + 1):
            row_vals = [ws.cell(r, c).value for c in range(1, ws.max_column + 1)]
            sym = row_vals[idx_map["Mã CK"]] if "Mã CK" in idx_map else None
            if not sym:
                continue
            def _get(col: str) -> object:
                c_idx = idx_map.get(col)
                return row_vals[c_idx] if c_idx is not None else None

            spot_xls = _get("Thị Giá (VNĐ)")
            target_xls = _get("Giá Mục Tiêu CTCK (VNĐ)")
            pe_val = _get("P/E Thực Tế (x)")
            roe_val = _get("ROE (%)")
            upside_val = _get("Biên An Toàn Upside (%)")
            gate_val = _get("KẾT LUẬN CỔNG")
            tier_val = _get("PHÂN TẦNG ĐẦU TƯ")
            rec_val = _get("KHUYẾN NGHỊ ĐỊNH CHẾ")

            result[str(sym)] = {
                "spot_xls": float(spot_xls) if isinstance(spot_xls, (int, float)) else None,
                "target_price": float(target_xls) if isinstance(target_xls, (int, float)) else None,
                "pe": float(pe_val) if isinstance(pe_val, (int, float)) else None,
                "roe": float(roe_val) if isinstance(roe_val, (int, float)) else None,
                "upside": float(upside_val) if isinstance(upside_val, (int, float)) else None,
                "gate": str(gate_val) if gate_val else "Không có dữ liệu",
                "tier": str(tier_val) if tier_val else "Chưa xếp hạng",
                "rec": str(rec_val) if rec_val else "",
                "pro_score": None,
            }

    if "Top_Co_Phieu_Chon_Loc" in wb.sheetnames:
        ws_top = wb["Top_Co_Phieu_Chon_Loc"]
        headers_top = [ws_top.cell(5, c).value for c in range(1, ws_top.max_column + 1)]
        idx_top = {h: i for i, h in enumerate(headers_top) if h}
        for r in range(6, ws_top.max_row + 1):
            row_vals = [ws_top.cell(r, c).value for c in range(1, ws_top.max_column + 1)]
            sym = row_vals[idx_top["Mã CK"]] if "Mã CK" in idx_top else None
            if not sym:
                continue
            score = row_vals[idx_top.get("Tổng Điểm", 0)]
            if str(sym) in result and isinstance(score, (int, float)):
                result[str(sym)]["pro_score"] = float(score)

    return result


def classify_moneyness(spot: float, strike: float) -> str:
    """Classify Call Warrant moneyness relative to strike."""
    if strike <= 0:
        return "N/A"
    diff = (spot - strike) / strike
    if diff >= 0.10:
        return "Deep ITM"
    if diff >= 0.02:
        return "ITM"
    if diff >= -0.03:
        return "ATM"
    if diff >= -0.15:
        return "OTM"
    return "Deep OTM"


def score_warrant(row: dict) -> tuple[float, str, str]:
    """Compute institutional CW score (0-100), risk flag, and strategic profile."""
    # 1. Định giá Biến động & Hao mòn Thời gian (30 pts)
    iv_hv = row["IV_HV_Ratio"]
    if iv_hv is None:
        # Deep ITM traded near intrinsic without solvable IV -> check mispricing
        iv_pts = 16.0 if (row["Mispricing_Pct"] or 0.0) >= -0.02 else 8.0
    elif iv_hv <= 1.00:
        iv_pts = 15.0
    elif iv_hv <= 1.25:
        iv_pts = 13.0
    elif iv_hv <= 1.50:
        iv_pts = 9.0
    elif iv_hv <= 1.85:
        iv_pts = 4.0
    else:
        iv_pts = 0.0

    theta_pct = row["Theta_Pct_Day"] * 100.0
    if theta_pct <= 0.25:
        theta_pts = 8.0
    elif theta_pct <= 0.45:
        theta_pts = 6.0
    elif theta_pct <= 0.75:
        theta_pts = 3.0
    else:
        theta_pts = 0.0

    be_dist = row["BreakEven_Dist_Pct"] * 100.0
    if be_dist <= 5.0:
        be_pts = 7.0
    elif be_dist <= 12.0:
        be_pts = 5.5
    elif be_dist <= 20.0:
        be_pts = 3.0
    else:
        be_pts = 0.0
    val_score = iv_pts + theta_pts + be_pts

    # 2. Kỳ hạn & Động lượng Greeks (20 pts)
    dtm = row["DTM"]
    if dtm >= 120:
        dtm_pts = 8.0
    elif dtm >= 75:
        dtm_pts = 7.0
    elif dtm >= 45:
        dtm_pts = 4.5
    else:
        dtm_pts = 1.0

    delta_u = row["Unit_Delta"]
    if 0.45 <= delta_u <= 0.78:
        delta_pts = 7.0
    elif 0.30 <= delta_u < 0.45 or delta_u > 0.78:
        delta_pts = 4.5
    else:
        delta_pts = 1.5

    gear = row["Effective_Gearing"]
    if 2.8 <= gear <= 6.5:
        gear_pts = 5.0
    elif 1.8 <= gear < 2.8 or 6.5 < gear <= 9.0:
        gear_pts = 3.5
    else:
        gear_pts = 1.0
    greek_score = dtm_pts + delta_pts + gear_pts

    # 3. Thanh khoản & Độ giãn Bid-Ask (20 pts)
    val_m = row["Traded_Val_M"]
    if val_m >= 500:
        liq_pts = 12.0
    elif val_m >= 200:
        liq_pts = 10.0
    elif val_m >= 80:
        liq_pts = 7.0
    elif val_m >= 30:
        liq_pts = 4.0
    else:
        liq_pts = 0.0

    spread_pct = row["BidAsk_Spread_Pct"] * 100.0 if row["BidAsk_Spread_Pct"] is not None else 99.0
    if row["Best1_Bid"] > 0 and row["Best1_Ask"] > 0:
        if spread_pct <= 2.5:
            sp_pts = 8.0
        elif spread_pct <= 5.0:
            sp_pts = 6.0
        elif spread_pct <= 8.0:
            sp_pts = 3.0
        else:
            sp_pts = 0.0
    else:
        sp_pts = 0.0
    liq_score = liq_pts + sp_pts

    # 4. Chất lượng Cơ sở & Xu hướng Kỹ thuật (20 pts)
    pro_score = row["Underlying_PRO_Score"]
    if pro_score is not None:
        fund_pts = min(12.0, max(2.0, (pro_score - 50.0) / 45.0 * 12.0))
    else:
        fund_pts = 5.0

    spot = row["Underlying_Spot"]
    sma20 = row["SMA20"]
    sma50 = row["SMA50"]
    rsi14 = row["RSI14"]
    tech_pts = 0.0
    if sma20 > 0 and spot > sma20:
        tech_pts += 3.5
    if sma50 > 0 and spot > sma50:
        tech_pts += 2.5
    if 48 <= rsi14 <= 72:
        tech_pts += 2.0
    elif 40 <= rsi14 < 48:
        tech_pts += 1.0
    und_score = fund_pts + tech_pts

    # 5. Tổ chức Phát hành (10 pts)
    issuer_pts = ISSUER_SCORES.get(row["Issuer"], 5.0)

    total = round(val_score + greek_score + liq_score + und_score + issuer_pts, 1)

    # Flags & Profile
    warnings: list[str] = []
    if dtm < 45:
        warnings.append("Cận đáo hạn (<45N)")
    if val_m < 50:
        warnings.append("Thanh khoản thấp (<50Tr)")
    if row["Best1_Bid"] <= 0 or row["Best1_Ask"] <= 0:
        warnings.append("Trống sổ lệnh Bid/Ask")
    elif spread_pct > 7.5:
        warnings.append(f"Spread rộng ({spread_pct:.1f}%)")
    if row["CW_Price"] < 150:
        warnings.append("Thị giá siêu nhỏ (<150đ)")
    if iv_hv is not None and iv_hv > 1.75:
        warnings.append(f"IV đắt (IV/HV={iv_hv:.2f}x)")
    if be_dist > 25.0:
        warnings.append(f"Điểm hòa vốn xa (+{be_dist:.1f}%)")

    risk_flag = "ĐẠT CỔNG AN TOÀN" if not warnings else " | ".join(warnings)

    if not warnings and dtm >= 75 and 0.35 <= delta_u <= 0.85:
        profile = "TRUNG HẠN AN TOÀN"
    elif (
        dtm >= 35
        and val_m >= 100
        and row["CW_Price"] >= 200
        and spread_pct <= 7.0
        and gear >= 3.2
        and be_dist <= 22.0
        and (iv_hv is None or iv_hv <= 1.65)
        and theta_pct <= 1.5
    ):
        profile = "LƯỚT SÓNG ĐÒN BẨY"
    elif not warnings:
        profile = "THEO DÕI"
    else:
        profile = "RỦI RO / LOẠI BỎ"

    return total, risk_flag, profile


def style_worksheet(
    ws: openpyxl.worksheet.worksheet.Worksheet,
    title: str,
    subtitle: str,
    df: pd.DataFrame,
    header_row: int = 4,
    pct_cols: set[str] | None = None,
    int_cols: set[str] | None = None,
    dec_cols: set[str] | None = None,
) -> None:
    """Apply clean institutional styling, number formats, freeze panes, and autofilter."""
    pct_cols = pct_cols or set()
    int_cols = int_cols or set()
    dec_cols = dec_cols or set()

    navy_fill = PatternFill("solid", fgColor="1B365D")
    sub_fill = PatternFill("solid", fgColor="EBF1F5")
    zebra_fill = PatternFill("solid", fgColor="F8FAFC")
    green_fill = PatternFill("solid", fgColor="DCFCE7")
    amber_fill = PatternFill("solid", fgColor="FEF9C3")
    red_fill = PatternFill("solid", fgColor="FEE2E2")
    thin_side = Side(style="thin", color="CBD5E1")
    border = Border(left=thin_side, right=thin_side, top=thin_side, bottom=thin_side)

    ws["A1"] = title
    ws["A1"].font = Font(name="Calibri", size=14, bold=True, color="1B365D")
    ws["A2"] = subtitle
    ws["A2"].font = Font(name="Calibri", size=10, italic=True, color="475569")

    cols = list(df.columns)
    for c_idx, col_name in enumerate(cols, start=1):
        cell = ws.cell(row=header_row, column=c_idx, value=col_name)
        cell.font = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
        cell.fill = navy_fill
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = border
    ws.row_dimensions[header_row].height = 30

    for r_offset, (_, row) in enumerate(df.iterrows(), start=1):
        r_idx = header_row + r_offset
        is_even = r_offset % 2 == 0
        for c_idx, col_name in enumerate(cols, start=1):
            val = row[col_name]
            if pd.isna(val):
                val = None
            cell = ws.cell(row=r_idx, column=c_idx, value=val)
            cell.font = Font(name="Calibri", size=10, color="0F172A")
            cell.border = border
            if is_even:
                cell.fill = zebra_fill

            if col_name in pct_cols and isinstance(val, (int, float)):
                cell.number_format = "0.0%"
                cell.alignment = Alignment(horizontal="right", vertical="center")
            elif col_name in int_cols and isinstance(val, (int, float)):
                cell.number_format = "#,##0"
                cell.alignment = Alignment(horizontal="right", vertical="center")
            elif col_name in dec_cols and isinstance(val, (int, float)):
                cell.number_format = "0.00"
                cell.alignment = Alignment(horizontal="right", vertical="center")
            elif isinstance(val, (int, float)):
                cell.alignment = Alignment(horizontal="right", vertical="center")
            else:
                cell.alignment = Alignment(horizontal="left", vertical="center")

            if col_name == "Phân Nhóm Chiến Lược" and isinstance(val, str):
                cell.alignment = Alignment(horizontal="center", vertical="center")
                if "TRUNG HẠN" in val:
                    cell.fill = green_fill
                    cell.font = Font(name="Calibri", size=10, bold=True, color="166534")
                elif "LƯỚT SÓNG" in val:
                    cell.fill = amber_fill
                    cell.font = Font(name="Calibri", size=10, bold=True, color="854D0E")
                elif "RỦI RO" in val:
                    cell.fill = red_fill
                    cell.font = Font(name="Calibri", size=10, color="991B1B")

            if col_name == "Trạng Thái Cổng" and isinstance(val, str):
                if val == "ĐẠT CỔNG AN TOÀN":
                    cell.fill = sub_fill
                    cell.font = Font(name="Calibri", size=10, bold=True, color="1E40AF")

    ws.freeze_panes = ws.cell(row=header_row + 1, column=3)
    if len(df) > 0:
        last_col = get_column_letter(len(cols))
        ws.auto_filter.ref = f"A{header_row}:{last_col}{header_row + len(df)}"

    for c_idx, col_name in enumerate(cols, start=1):
        max_len = max([len(str(col_name))] + [len(str(v)) for v in df[col_name].head(40) if pd.notna(v)])
        ws.column_dimensions[get_column_letter(c_idx)].width = min(max(max_len + 4, 11), 38)


def build_summary_sheet(
    ws: openpyxl.worksheet.worksheet.Worksheet,
    df_all: pd.DataFrame,
    df_mid: pd.DataFrame,
    df_swing: pd.DataFrame,
    run_time: str,
) -> None:
    """Create executive summary and underlying breakdown sheet."""
    ws["A1"] = "HỆ THỐNG SÀNG LỌC & ĐỊNH GIÁ CHỨNG QUYỀN HOSE (BLACK-SCHOLES-MERTON PRO)"
    ws["A1"].font = Font(name="Calibri", size=15, bold=True, color="1B365D")
    ws["A2"] = (
        f"Cập nhật lúc: {run_time} | Lãi suất phi rủi ro r = {RISK_FREE_RATE:.1%} | "
        f"Tổng CW HOSE: {len(df_all)} | Đạt Trung hạn: {len(df_mid)} | Đạt Lướt sóng: {len(df_swing)}"
    )
    ws["A2"].font = Font(name="Calibri", size=10, italic=True, color="475569")

    rules = [
        ("THAM SỐ & CỔNG AN TOÀN", "GIÁ TRỊ / QUY TẮC ÁP DỤNG"),
        ("Nguồn dữ liệu trực tiếp", "SSI iBoard CW API (toàn bộ CW HOSE) + Entrade 180D OHLCV + File PRO cơ bản"),
        ("Mô hình định giá", "Black-Scholes-Merton (Call Warrant điều chỉnh Tỷ lệ chuyển đổi CR, r = 4.5%)"),
        ("Đo lường độ rẻ biến động", "IV/HV60 <= 1.25x là hợp lý/rẻ; > 1.75x bị gắn cờ đắt (Overpriced Volatility)"),
        ("Cổng Trung Hạn An Toàn", "DTM >= 75 ngày | GTGD >= 50 Tr/phiên | Giá >= 150đ | Spread <= 7.5% | Delta >= 0.35 | Hòa vốn <= +25%"),
        ("Cổng Lướt Sóng Đòn Bẩy", "DTM >= 35 ngày | GTGD >= 100 Tr/phiên | Giá >= 200đ | Spread <= 7.0% | Gearing >= 3.2x | Hòa vốn <= +22% | IV/HV <= 1.65x"),
    ]
    navy_fill = PatternFill("solid", fgColor="1B365D")
    thin_side = Side(style="thin", color="CBD5E1")
    border = Border(left=thin_side, right=thin_side, top=thin_side, bottom=thin_side)

    for idx, (k, v) in enumerate(rules, start=4):
        c1 = ws.cell(row=idx, column=1, value=k)
        c2 = ws.cell(row=idx, column=2, value=v)
        c1.border = border
        c2.border = border
        if idx == 4:
            c1.fill = navy_fill
            c2.fill = navy_fill
            c1.font = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
            c2.font = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
        else:
            c1.font = Font(name="Calibri", size=10, bold=True, color="1E293B")
            c2.font = Font(name="Calibri", size=10, color="0F172A")

    # Underlying overview table
    und_summary = (
        df_all.groupby("Mã Cơ Sở", as_index=False)
        .agg(
            Gia_Co_So=("Giá Cơ Sở (VNĐ)", "first"),
            HV60=("HV 60P (%)", "first"),
            RSI14=("RSI 14", "first"),
            Diem_PRO=("Điểm Cơ Bản PRO", "first"),
            Target_CTCK=("Target CTCK (VNĐ)", "first"),
            Upside_CB=("Upside Cơ Bản (%)", "first"),
            Tong_CW=("Mã CW", "count"),
            CW_Dat_An_Toan=("Trạng Thái Cổng", lambda s: int((s == "ĐẠT CỔNG AN TOÀN").sum())),
            Diem_CW_Cao_Nhat=("Điểm CW (100)", "max"),
        )
        .sort_values(by=["CW_Dat_An_Toan", "Diem_CW_Cao_Nhat"], ascending=[False, False])
    )
    und_summary.columns = [
        "Mã Cơ Sở",
        "Giá Cơ Sở (VNĐ)",
        "HV 60P (%)",
        "RSI 14",
        "Điểm Cơ Bản PRO",
        "Target CTCK (VNĐ)",
        "Upside Cơ Bản (%)",
        "Tổng Số CW",
        "Số CW Đạt Cổng",
        "Điểm CW Cao Nhất",
    ]
    start_row = 12
    ws.cell(row=start_row - 1, column=1, value="TỔNG HỢP THEO CỔ PHIẾU CƠ SỞ (20 MÃ CÓ CHỨNG QUYỀN)").font = Font(
        name="Calibri", size=11, bold=True, color="1B365D"
    )
    for c_idx, col_name in enumerate(und_summary.columns, start=1):
        c = ws.cell(row=start_row, column=c_idx, value=col_name)
        c.fill = navy_fill
        c.font = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
        c.border = border
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

    for r_off, (_, row) in enumerate(und_summary.iterrows(), start=1):
        r_idx = start_row + r_off
        for c_idx, col_name in enumerate(und_summary.columns, start=1):
            val = None if pd.isna(row[col_name]) else row[col_name]
            c = ws.cell(row=r_idx, column=c_idx, value=val)
            c.border = border
            c.font = Font(name="Calibri", size=10)
            if col_name in {"HV 60P (%)", "Upside Cơ Bản (%)"} and isinstance(val, (int, float)):
                c.number_format = "0.0%"
            elif col_name in {"Giá Cơ Sở (VNĐ)", "Target CTCK (VNĐ)", "Tổng Số CW", "Số CW Đạt Cổng"} and isinstance(
                val, (int, float)
            ):
                c.number_format = "#,##0"
            elif isinstance(val, (int, float)):
                c.number_format = "0.0"

    ws.column_dimensions["A"].width = 30
    ws.column_dimensions["B"].width = 76
    for col_letter in ["C", "D", "E", "F", "G", "H", "I", "J"]:
        ws.column_dimensions[col_letter].width = 17


def run_cw_screener() -> pd.DataFrame:
    """Execute end-to-end HOSE covered warrant screening and export workbook."""
    print("=" * 72)
    print("HỆ THỐNG SÀNG LỌC & ĐỊNH GIÁ CHỨNG QUYỀN ĐỊNH CHẾ (BLACK-SCHOLES-MERTON)")
    print("=" * 72)

    cw_raw, hose_map = fetch_ssi_cw_and_hose()
    print(f"-> Đã tải {len(cw_raw)} chứng quyền niêm yết HOSE từ SSI iBoard.")

    underlyings = sorted({x["underlyingSymbol"] for x in cw_raw if x.get("underlyingSymbol")})
    tech_map: dict[str, dict[str, float]] = {}
    with ThreadPoolExecutor(max_workers=12) as pool:
        for sym, metrics in pool.map(fetch_underlying_technicals, underlyings):
            tech_map[sym] = metrics
    print(f"-> Đã tính biến động lịch sử HV20/60/90 & chỉ báo kỹ thuật cho {len(tech_map)} mã cơ sở.")

    fund_map = load_underlying_fundamentals()
    today = datetime.date.today()

    records: list[dict] = []
    for item in cw_raw:
        if item.get("coveredWarrantType") != "C" or item.get("permaHalt"):
            continue
        sym_cw = str(item.get("stockSymbol", "")).strip()
        sym_u = str(item.get("underlyingSymbol", "")).strip()
        if not sym_cw or not sym_u:
            continue

        u_info = hose_map.get(sym_u, {})
        spot = float(u_info.get("matchedPrice") or u_info.get("refPrice") or u_info.get("priorClosePrice") or 0.0)
        if spot <= 0:
            continue

        strike = float(item.get("exercisePrice") or 0.0)
        cr = parse_conversion_ratio(item.get("exerciseRatio"))
        mat_date = parse_date_flexible(item.get("maturityDate")) or parse_date_flexible(item.get("lastTradingDate"))
        if not mat_date:
            continue
        dtm = (mat_date - today).days
        if dtm <= 0:
            continue
        t_years = dtm / 365.0

        best1_bid = float(item.get("best1Bid") or 0.0)
        best1_ask = float(item.get("best1Offer") or 0.0)
        matched_p = float(item.get("matchedPrice") or 0.0)
        ref_p = float(item.get("refPrice") or item.get("priorClosePrice") or 0.0)
        # Prefer actionable Ask price when live orderbook is open; fallback to matched/ref
        cw_price = best1_ask if best1_ask > 0 else (matched_p if matched_p > 0 else ref_p)
        if cw_price <= 0:
            continue

        spread_pct = ((best1_ask - best1_bid) / best1_ask) if (best1_bid > 0 and best1_ask > 0) else None
        traded_val_m = float(item.get("nmTotalTradedValue") or 0.0) / 1e6
        traded_qty = int(item.get("nmTotalTradedQty") or 0)

        tech = tech_map.get(sym_u, {})
        hv60 = float(tech.get("hv60", 0.30))
        bsm = compute_bsm_metrics(cw_price, spot, strike, t_years, cr, hv60)

        breakeven = strike + cw_price * cr
        be_dist_pct = (breakeven - spot) / spot if spot > 0 else 0.0

        fund = fund_map.get(sym_u, {})
        target_p = fund.get("target_price")
        raw_upside = fund.get("upside")
        # Guard against stale/unadjusted base targets (< 60% of current price)
        valid_target = target_p if (target_p is not None and target_p >= spot * 0.60) else None
        valid_upside = ((valid_target - spot) / spot) if valid_target else None
        cw_upside_at_target = None
        if valid_target and valid_target > strike and cw_price > 0:
            payoff_at_target = max(0.0, valid_target - strike) / cr
            cw_upside_at_target = (payoff_at_target - cw_price) / cw_price

        rec_dict = {
            "Mã CW": sym_cw,
            "Mã Cơ Sở": sym_u,
            "Tổ Chức PH": str(item.get("issuerName", "")),
            "Đáo Hạn": mat_date.strftime("%d/%m/%Y"),
            "DTM (Ngày)": dtm,
            "Trạng Thái Giá": classify_moneyness(spot, strike),
            "Giá Cơ Sở (VNĐ)": spot,
            "Giá Thực Hiện (K)": strike,
            "Tỷ Lệ CĐ": round(cr, 4),
            "Thị Giá CW (VNĐ)": cw_price,
            "Giá Khớp (VNĐ)": matched_p,
            "Bid1 (VNĐ)": best1_bid,
            "Ask1 (VNĐ)": best1_ask,
            "Spread Bid-Ask (%)": spread_pct,
            "GTGD Phiên (Triệu)": round(traded_val_m, 1),
            "KLGD (CP)": traded_qty,
            "Giá Lý Thuyết BS": round(bsm.fair_price, 0),
            "Chênh Giá BS (%)": bsm.mispricing_pct,
            "HV 60P (%)": hv60,
            "IV Hàm Ẩn (%)": bsm.implied_vol,
            "Tỷ Số IV/HV": bsm.iv_hv_ratio,
            "Delta Cơ Sở N(d1)": round(bsm.unit_delta, 3),
            "Delta CW": round(bsm.cw_delta, 4),
            "Đòn Bẩy Hiệu Dụng (x)": round(bsm.effective_gearing, 2),
            "Theta / Ngày (VNĐ)": round(bsm.theta_per_day, 2),
            "Hao Mòn Theta (%/Ng)": bsm.theta_pct_day,
            "Điểm Hòa Vốn (VNĐ)": round(breakeven, 0),
            "Cần Tăng Hòa Vốn (%)": be_dist_pct,
            "RSI 14": round(float(tech.get("rsi14", 50.0)), 1),
            "Điểm Cơ Bản PRO": fund.get("pro_score"),
            "Target CTCK (VNĐ)": valid_target,
            "Upside Cơ Bản (%)": valid_upside,
            "Upside CW tại Target (%)": cw_upside_at_target,
            # Helper keys for scoring
            "IV_HV_Ratio": bsm.iv_hv_ratio,
            "Mispricing_Pct": bsm.mispricing_pct,
            "Theta_Pct_Day": bsm.theta_pct_day,
            "BreakEven_Dist_Pct": be_dist_pct,
            "DTM": dtm,
            "Unit_Delta": bsm.unit_delta,
            "Effective_Gearing": bsm.effective_gearing,
            "Traded_Val_M": traded_val_m,
            "BidAsk_Spread_Pct": spread_pct,
            "Best1_Bid": best1_bid,
            "Best1_Ask": best1_ask,
            "CW_Price": cw_price,
            "Underlying_PRO_Score": fund.get("pro_score"),
            "Underlying_Spot": spot,
            "SMA20": float(tech.get("sma20", 0.0)),
            "SMA50": float(tech.get("sma50", 0.0)),
            "RSI14": float(tech.get("rsi14", 50.0)),
            "Issuer": str(item.get("issuerName", "")),
        }
        score, risk_flag, profile = score_warrant(rec_dict)
        rec_dict["Điểm CW (100)"] = score
        rec_dict["Phân Nhóm Chiến Lược"] = profile
        rec_dict["Trạng Thái Cổng"] = risk_flag
        records.append(rec_dict)

    df_raw = pd.DataFrame(records)
    display_cols = [
        "Mã CW",
        "Mã Cơ Sở",
        "Tổ Chức PH",
        "Điểm CW (100)",
        "Phân Nhóm Chiến Lược",
        "Trạng Thái Cổng",
        "Đáo Hạn",
        "DTM (Ngày)",
        "Trạng Thái Giá",
        "Giá Cơ Sở (VNĐ)",
        "Giá Thực Hiện (K)",
        "Tỷ Lệ CĐ",
        "Thị Giá CW (VNĐ)",
        "Bid1 (VNĐ)",
        "Ask1 (VNĐ)",
        "Spread Bid-Ask (%)",
        "GTGD Phiên (Triệu)",
        "Giá Lý Thuyết BS",
        "Chênh Giá BS (%)",
        "HV 60P (%)",
        "IV Hàm Ẩn (%)",
        "Tỷ Số IV/HV",
        "Delta Cơ Sở N(d1)",
        "Đòn Bẩy Hiệu Dụng (x)",
        "Hao Mòn Theta (%/Ng)",
        "Điểm Hòa Vốn (VNĐ)",
        "Cần Tăng Hòa Vốn (%)",
        "RSI 14",
        "Điểm Cơ Bản PRO",
        "Target CTCK (VNĐ)",
        "Upside Cơ Bản (%)",
        "Upside CW tại Target (%)",
    ]

    df_all = df_raw.sort_values(by=["Điểm CW (100)", "GTGD Phiên (Triệu)"], ascending=[False, False]).copy()
    df_mid = df_all[df_all["Phân Nhóm Chiến Lược"] == "TRUNG HẠN AN TOÀN"].copy()
    df_swing = df_all[
        (df_all["Phân Nhóm Chiến Lược"] == "LƯỚT SÓNG ĐÒN BẨY")
        | ((df_all["Phân Nhóm Chiến Lược"] == "TRUNG HẠN AN TOÀN") & (df_all["Đòn Bẩy Hiệu Dụng (x)"] >= 3.5))
    ].sort_values(by=["Điểm CW (100)", "Đòn Bẩy Hiệu Dụng (x)"], ascending=[False, False]).copy()

    # Limit helper columns cleanly
    df_all_out = df_all[display_cols].reset_index(drop=True)
    df_mid_out = df_mid[display_cols].reset_index(drop=True)
    df_swing_out = df_swing[display_cols].reset_index(drop=True)

    pct_cols = {
        "Spread Bid-Ask (%)",
        "Chênh Giá BS (%)",
        "HV 60P (%)",
        "IV Hàm Ẩn (%)",
        "Hao Mòn Theta (%/Ng)",
        "Cần Tăng Hòa Vốn (%)",
        "Upside Cơ Bản (%)",
        "Upside CW tại Target (%)",
    }
    int_cols = {
        "DTM (Ngày)",
        "Giá Cơ Sở (VNĐ)",
        "Giá Thực Hiện (K)",
        "Thị Giá CW (VNĐ)",
        "Bid1 (VNĐ)",
        "Ask1 (VNĐ)",
        "Giá Lý Thuyết BS",
        "Điểm Hòa Vốn (VNĐ)",
        "Target CTCK (VNĐ)",
    }
    dec_cols = {
        "Điểm CW (100)",
        "Tỷ Lệ CĐ",
        "GTGD Phiên (Triệu)",
        "Tỷ Số IV/HV",
        "Delta Cơ Sở N(d1)",
        "Đòn Bẩy Hiệu Dụng (x)",
        "RSI 14",
        "Điểm Cơ Bản PRO",
    }

    wb = openpyxl.Workbook()
    ws_sum = wb.active
    ws_sum.title = "Tong_Quan_Chien_Luoc"
    run_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    build_summary_sheet(ws_sum, df_all_out, df_mid_out, df_swing_out, run_time)

    ws_mid = wb.create_sheet("Top_CW_Trung_Han_An_Toan")
    style_worksheet(
        ws_mid,
        "TOP CHỨNG QUYỀN TRUNG HẠN AN TOÀN (DTM >= 75 NGÀY, DELTA >= 0.35, IV HỢP LÝ)",
        "Ưu tiên: Cơ sở có điểm PRO cao, thời gian nắm giữ thoải mái, hao mòn Theta thấp, thanh khoản & spread chuẩn",
        df_mid_out,
        pct_cols=pct_cols,
        int_cols=int_cols,
        dec_cols=dec_cols,
    )

    ws_swing = wb.create_sheet("Top_CW_Luot_Song_Don_Bay")
    style_worksheet(
        ws_swing,
        "TOP CHỨNG QUYỀN LƯỚT SÓNG ĐÒN BẨY CAO (GEARING >= 3.2x, GTGD >= 100 TRIỆU/PHIÊN)",
        "Phù hợp giao dịch theo sóng ngắn 1-4 tuần trên cổ phiếu dẫn dắt có RSI và thanh khoản mạnh",
        df_swing_out,
        pct_cols=pct_cols,
        int_cols=int_cols,
        dec_cols=dec_cols,
    )

    ws_all = wb.create_sheet("Toan_Bo_CW_HOSE")
    style_worksheet(
        ws_all,
        f"DỮ LIỆU ĐỊNH LƯỢNG TOÀN BỘ {len(df_all_out)} CHỨNG QUYỀN NIÊM YẾT HOSE",
        "Chú ý cột 'Trạng Thái Cổng' để tránh bẫy thanh khoản thấp, spread rộng hoặc cận đáo hạn",
        df_all_out,
        pct_cols=pct_cols,
        int_cols=int_cols,
        dec_cols=dec_cols,
    )

    wb.save(OUT_EXCEL_PATH)
    if os.path.isdir(DOWNLOADS_DIR):
        shutil.copy2(OUT_EXCEL_PATH, OUT_DOWNLOADS_PATH)

    print(f"-> Đã phân tích {len(df_all_out)} CW | Đạt Trung hạn: {len(df_mid_out)} | Đạt Lướt sóng: {len(df_swing_out)}")
    print(f"-> Đã xuất workbook: {OUT_EXCEL_PATH}")
    print(f"-> Đã sao chép ra Downloads: {OUT_DOWNLOADS_PATH}")
    return df_all_out


if __name__ == "__main__":
    df_res = run_cw_screener()
    cols_show = [
        "Mã CW",
        "Mã Cơ Sở",
        "Tổ Chức PH",
        "Điểm CW (100)",
        "Đáo Hạn",
        "DTM (Ngày)",
        "Trạng Thái Giá",
        "Giá Cơ Sở (VNĐ)",
        "Giá Thực Hiện (K)",
        "Tỷ Lệ CĐ",
        "Thị Giá CW (VNĐ)",
        "Giá Lý Thuyết BS",
        "Spread Bid-Ask (%)",
        "GTGD Phiên (Triệu)",
        "IV Hàm Ẩn (%)",
        "HV 60P (%)",
        "Tỷ Số IV/HV",
        "Delta Cơ Sở N(d1)",
        "Đòn Bẩy Hiệu Dụng (x)",
        "Hao Mòn Theta (%/Ng)",
        "Điểm Hòa Vốn (VNĐ)",
        "Cần Tăng Hòa Vốn (%)",
        "Upside Cơ Bản (%)",
    ]
    print("\n=== TOP 10 TRUNG HẠN AN TOÀN ===")
    sub_mid = df_res[df_res["Phân Nhóm Chiến Lược"] == "TRUNG HẠN AN TOÀN"].head(10)
    print(sub_mid[cols_show].to_string(index=False))

    print("\n=== TOP 10 LƯỚT SÓNG ĐÒN BẨY (ĐỘC LẬP & IV HỢP LÝ <= 1.65x) ===")
    sub_swing = df_res[df_res["Phân Nhóm Chiến Lược"] == "LƯỚT SÓNG ĐÒN BẨY"].head(10)
    print(sub_swing[cols_show].to_string(index=False))

    print("\n=== TOP CW CHO CÁC MÃ CƠ SỞ ĐẦU BẢNG FILE PRO (HPG, VHM, MWG, FPT, VPB, TCB, HDB, ACB, SHB) ===")
    focus_syms = ["HPG", "VHM", "MWG", "FPT", "VPB", "TCB", "HDB", "ACB", "SHB"]
    sub_focus = (
        df_res[(df_res["Mã Cơ Sở"].isin(focus_syms)) & (df_res["Trạng Thái Cổng"] == "ĐẠT CỔNG AN TOÀN")]
        .sort_values(by=["Điểm CW (100)", "GTGD Phiên (Triệu)"], ascending=[False, False])
        .groupby("Mã Cơ Sở", as_index=False)
        .head(2)
    )
    print(sub_focus[cols_show].to_string(index=False))
