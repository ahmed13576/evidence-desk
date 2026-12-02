# Data and field workflows

## Published field register included in the lab

**Attribution.** Copyright © 2025 Aleksandar Pudar. Pudar, A. (2025). *RBM PoF Model and Supporting Data for Risk-Based and Condition-Based Crude-Oil Tank Inspection Optimisation*, version 1.0.0, Zenodo. `data/pudar-wbt-s6.csv` adapts Appendix A by retaining every `WBT-S6` row in source order and converting date strings from `DD/MM/YYYY` to ISO `YYYY-MM-DD`. Source column names, reading IDs and thickness values are preserved. [Dataset DOI](https://doi.org/10.5281/zenodo.16780668), [Zenodo record metadata](https://zenodo.org/api/records/16780668), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The author describes the register as external ultrasonic thickness (UT) measurements taken from the ballast or void side of cargo-oil-tank boundaries on one Aframax vessel. `WBT-S6` is the starboard wing-ballast-tank label. `A1` through `D10` are reported grid labels. Use the pair `Tank` and `Grid_Position` as a replay location key. The released six-column file lacks vessel identity, plate coordinates, formal campaign IDs, times of day, time zones, repair records and row-level calibration evidence. A grid label supports repeat comparison in this file. Exact point relocation and its suitability for an engineering trend require field evidence. The public archive is the source of the lab data. [Author's paper, Appendix A](https://doi.org/10.5281/zenodo.16812883).

| Property | Verified fixture value |
| --- | --- |
| Size | 420 readings across 40 grid locations, selected from 4,912 archive rows |
| Date coverage | 2015-03-05 through 2025-05-26, spanning 11 calendar years and 397 distinct date strings |
| Repeated locations | All 40 have readings on multiple dates. Each has 4–18 readings across 3–11 distinct calendar years. |
| Source date granularity | Calendar dates. Calendar-year grouping is a replay filter. |
| Design plate thickness | `Original_Scantling_mm` is 20 mm in every included row |
| Remaining thickness measured by UT | `Measured_Thickness_mm` ranges from 18.89 to 20 mm |
| Evidence identity | 420 unique `Reading_ID` values. Preserve IDs when sorting or grouping. |
| Location-date duplicates | Zero repeated `Tank + Grid_Position + Measurement_Date` keys in the WBT-S6 fixture |

Nominal scantling is the design thickness. Field acceptance, minimum required thickness and remaining-life criteria depend on the approved basis for the asset. This replay fixture is suitable for training and testing the evidence trail.

### Regenerate and verify

Run from the lab root with Python 3 and its standard library. The extractor verifies the archive fingerprint, reads one ZIP member in memory, selects one tank and writes the CSV. The archive and its other appendices stay upstream. You can supply an already downloaded archive with `--archive path/to/RBM_PoF_Model.zip`.

```sh
python data/extract-pudar-wbt-s6.py
```

| Artifact | Fingerprint |
| --- | --- |
| Zenodo `RBM_PoF_Model.zip` (169,298 bytes) | MD5 `4735bbeca392636f9b2ba91b2c2b42fc`, as published by Zenodo |
| Same archive | SHA-256 `f1596c42324701eb0ef5b1448729702aecd12117d5384918be2398f9d243808b` |
| `data/pudar-wbt-s6.csv` (14,678 bytes, UTF-8 with LF) | SHA-256 `8c26e56b4063bf97f760e6b334e828687197d7be51450672e57bb23d4ae387d4` |

**Pre-existing materials.** Pudar’s dataset and article are third-party research. The selected CSV is byte-identical to the pre-existing Nebuis/FlawCheck WBT-S6 fixture. The standalone extractor above reproduces it directly from the publisher's frozen archive. [Earlier FlawCheck demo fixture](https://github.com/ahmed13576/flawcheck/blob/main/public/sample-ut-register-subset.csv).

## Independent repeated UT experiment

Cortés, A., and Irizar, A. (2024). *Experiment to measure the thickness loss due to corrosion of a 5mm uncoated steel sample exposed close to the shore during 6 months*, version v1, CEIT/Zenodo. CEIT exposed a 5 mm uncoated steel sample near the shore on Gran Canaria and monitored it with an attached ultrasonic sensor node. The deposit describes two thickness measurements per day and an experiment starting in March 2022. [Dataset and CC BY 4.0 terms](https://zenodo.org/records/13897090).

The 49,918,087-byte `UniformCorrosionExperiment_Ceit.json` matched the published MD5 `6db405ab03922aeaf5560ed634cd94df`. It contains 2,715 timestamped acquisitions from sample `S355-00-02`, node `AA04` and piezo `V111`. File timestamps span `2022-02-22T12:01:10.833` through `2022-07-29T05:27:35.400` and carry no UTC offset. The record’s March start describes the experiment, while the file includes February acquisitions. The public description gives a measurement cadence and the file stores multiple signal acquisitions. Treat the experiment start and cadence as study metadata and keep file timestamps verbatim in any acquisition replay. The file provides waveforms and time-of-flight fields such as `tof` and `tof_c`, with no named millimetre thickness field. Deriving millimetres requires documented time units, wave speed and calibration for the actual setup.

This source is suitable for repeated single-sensor acquisition replay, including timestamp gaps and signal-quality checks. A multi-location tank map requires separate spatial data. The lab links the CEIT deposit and uses its observed schema for reference.

## Field QA exercises using the tank register

| Exercise | Evidence to reproduce | Reviewer action |
| --- | --- | --- |
| Retain a short-interval reread | `WBT-S6 / B1` has ID `358`, 19.64 mm on 2022-03-22, and ID `13`, 19.40 mm on 2022-04-10, 19 days apart. | Keep both readings. Before interpreting the change, check the original acquisition context and the approved minimum interval for the intended comparison. Timestamps sharing a calendar year can represent separate visits or rereads. |
| Investigate apparent wall gain | `WBT-S6 / B2` moves from ID `801`, 19.11 mm on 2018-02-12, to ID `774`, 19.91 mm on 2020-02-20, a gain of 0.80 mm. | Preserve both rows and surface a review flag. Check point relocation, surface preparation, gauge settings, calibration and any repair record before attributing the increase to a cause. |
| Preserve the historical low | `WBT-S6 / D8` reaches 18.89 mm at ID `2356` on 2017-02-25. Its latest reading is ID `1647`, 19.61 mm on 2024-04-05. | Show historical minimum and latest reading with their source IDs. Use the low to locate the earlier evidence for review. |
| Respect irregular coverage | `WBT-S6 / C6` jumps from ID `3736` on 2019-02-26 to ID `3792` on 2022-02-15. | Use elapsed days between actual dates. Leave observed gaps visible and keep their cause unknown unless supported by field evidence. |
| Replay a cutoff | At the end of 2024, `WBT-S6 / B1` ends at ID `4715`, 19.48 mm on 2023-12-18. With 2025 included, it ends at ID `1297`, 19.92 mm on 2025-05-01. | Recompute latest, prior and minimum using the readings available at the cutoff and keep the original IDs in the trace. |

### Review sequence

1. Preserve the source file and fingerprint. Confirm the asset and repeat-point mapping, reading units and date convention before interpreting rows.
2. Flag import exceptions and preserve the original values for review. Resolve any same-location same-date conflict using acquisition timestamps, source sheets or approved corrections. Practice a same-day conflict with an explicitly synthetic fixture since the published WBT-S6 slice has none.
3. Compare the current reading, earlier readings and minimum with the source IDs in view. Document reasons for exclusions, repairs or rebaselining. Check the relevant instrument and calibration records before treating short-interval changes as a trend.
4. Record the evidence, applicable criterion, open questions, reviewer decision and follow-up together. Use the approved engineering workflow for asset decisions.
