"""Extract the CC BY 4.0 WBT-S6 replay fixture from the pinned Zenodo archive."""

import argparse
import csv
from datetime import datetime
from hashlib import sha256
from io import BytesIO, StringIO, TextIOWrapper
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile


ARCHIVE_URL = "https://zenodo.org/api/records/16780668/files/RBM_PoF_Model.zip/content"
ARCHIVE_SHA256 = "f1596c42324701eb0ef5b1448729702aecd12117d5384918be2398f9d243808b"
ARCHIVE_MEMBER = "data/Appendix_A_UT_register.csv"
HEADERS = [
    "Reading_ID",
    "Tank",
    "Grid_Position",
    "Original_Scantling_mm",
    "Measured_Thickness_mm",
    "Measurement_Date",
]
TANK = "WBT-S6"


def extract_subset(archive_bytes):
    if sha256(archive_bytes).hexdigest() != ARCHIVE_SHA256:
        raise ValueError("Unexpected archive SHA-256 for Zenodo record 16780668")

    with ZipFile(BytesIO(archive_bytes)) as archive:
        with TextIOWrapper(archive.open(ARCHIVE_MEMBER), encoding="utf-8-sig", newline="") as source:
            reader = csv.DictReader(source)
            if reader.fieldnames != HEADERS:
                raise ValueError("Unexpected Appendix A column names")
            rows = [row for row in reader if row["Tank"] == TANK]

    if len(rows) != 420 or len({row["Grid_Position"] for row in rows}) != 40:
        raise ValueError("Unexpected WBT-S6 row or grid-position count")

    for row in rows:
        row["Measurement_Date"] = datetime.strptime(row["Measurement_Date"], "%d/%m/%Y").date().isoformat()

    output = StringIO(newline="")
    writer = csv.DictWriter(output, HEADERS, lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return output.getvalue().encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path, help="Use a local copy of RBM_PoF_Model.zip")
    parser.add_argument("--output", type=Path, default=Path(__file__).with_name("pudar-wbt-s6.csv"))
    args = parser.parse_args()

    if args.archive is None:
        with urlopen(ARCHIVE_URL, timeout=30) as response:
            archive_bytes = response.read()
    else:
        archive_bytes = args.archive.read_bytes()

    subset = extract_subset(archive_bytes)
    args.output.write_bytes(subset)
    print(f"{sha256(subset).hexdigest()}  {args.output}")


if __name__ == "__main__":
    main()
