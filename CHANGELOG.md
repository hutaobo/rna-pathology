# Changelog — RNA-Pathology.com

This is a lightweight timeline of notable site changes.
Keep entries short and practical.

---

## 2026-12-30
- Gallery hub: "3D Spatial Data" now has its own button under the page title (moved out of the organ jump links).

## 2026-12-28
- Gallery: new group "3D Spatial Data" with `/gallery/spatial_3d/amphioxus_brain/` (33 s looping video, H.264, 1920 x 1080): seven
  structures of the amphioxus brain from a 3D StructureMap / delta-DI re-analysis of 33 registered Xenium sections (Lin et al.,
  Sci. Adv. 2026, doi:10.1126/sciadv.aee5076; GEO GSE327901). Names are candidate names that follow the authors' region annotation;
  hub total 150.

## 2026-12-18
- Gallery: added `/gallery/human_colorectal/crc_liver_metastasis/` (Xenium, hMulti_100g panel, FFPE, region HT413C1-Th1K2A1Us1_7):
  liver metastasis of colorectal cancer with HistoSeg structures (SPATHO explorer, delta-DI >= 1) named by a pathologist:
  metastatic CRC, TLS with bile duct, liver parenchyma, large vessel, fibrotic stroma and a low-quality area (two structures merged);
  all 477 panel genes in the gene picker. No H&E: the background is a cell-density map. Human Colorectal group now lists 2 pages;
  hub total 149.

## 2026-12-08
- Gallery: added `/gallery/human_breast/he_structure_pairs/` (static images): epithelial HistoSeg structures with candidate calls of
  normal, DCIS or invasive in 24 human breast Xenium sections. GSE350571 (6 sections) with registered H&E from BioImage Archive
  S-BIAD3080 (CC0); S-BIAD2146 / STHELAR (3 sections, CC BY 4.0); GSE348584 (15 sections) as structure maps only, because the H&E
  images published in Science (doi:10.1126/science.aef4622) are not openly licensed. Calls are not reviewed by a pathologist.
  Human Breast group in the hub now lists 17 pages.
- Gallery: added six pages `/gallery/human_breast/gse350571_p17/` ... `_p32/` (GEO GSE350571, Xenium Prime 5K breast cancer sections):
  registered H&E (BioImage Archive S-BIAD3080, CC0), all HistoSeg structures with candidate names (epithelial structures called
  normal, DCIS or invasive; other structures named from marker genes; not pathologist-reviewed) and a gene picker with the
  ~500 genes most enriched in the structures. Human Breast group now lists 23 pages.
- Gallery: added six pages `/gallery/human_breast/gse319940_097/`, `_047/`, `_089/`, `_100/`, `_046/`, `_049/` (GEO GSE319940, Xenium,
  HER2-positive breast cancer diagnostic biopsies, fresh frozen): HistoSeg structures with candidate names (from marker genes and
  the authors' cell-type labels; not pathologist-reviewed), all 330 panel genes in the picker, and the H&E deposited with each
  sample. No alignment was supplied, so the H&E was placed with an affine fitted to the density of nuclei (correlation 0.81-0.95).
  Human Breast group now lists 29 pages.
- Gallery: new group "Mouse Models" with 16 pages `/gallery/mouse_models/gse290529_d2_con_rep1/` ... `_d7_w0166_rep4/` (GEO GSE290529,
  Xenium Prime 5K mouse, MB49 mouse bladder cancer cell line grown subcutaneously in mice; day 2 and day 7, PBS control and W0166,
  four replicates each): HistoSeg structures with rule-based candidate names (not pathologist-reviewed) and a gene picker with the
  genes most enriched in the structures. No H&E of the profiled sections is available: the page background is a cell-density map,
  and a thumbnail of the published H&E of the same treatment group (Lee et al., Sci Rep, Fig. 4B, CC BY 4.0) is shown in the note.
  Hub total is now 144 pages.
- Gallery: four pages `/gallery/mouse_models/gse335211_kras_ctrl/`, `_kras_h3k36m/`, `_kras_setd2ko/`, `_kras_h3k36m_setd2ko/`
  (GEO GSE335211, Xenium Prime 5K mouse, lungs of Kras G12D mice, genetically engineered model): HistoSeg structures with
  candidate names written from marker genes (not pathologist-reviewed; "tumour" = region rich in alveolar type 2-like cells),
  gene picker including Col10a1; background is a cell-density map (no H&E deposited). Slider label on all Mouse Models pages
  changed from "H&E" to "Background". Mouse Models group now lists 20 pages; hub total 148.

## 2026-12-04
- Renamed "Tissue Molecular Anatomy" to "Spatial Pathology Atlas" (navigation, footer, hub title, breadcrumbs and back links).
- Landing view: below the body-map index, `/gallery/` shows one example picture: the normal human skin section, H&E with named
  structures and MKI67 transcripts per cell on top. The skin page gained an embed mode (`?embed=1`, optional `gene=`, `he=`, `names=0`).
  Subtitle changed to "Tissue structure dissected by molecular profiling."
- Site reduced to Tissue Molecular Anatomy: the navigation and footer no longer link to Database, Challenge, Book, Start here,
  Open Submissions, AI Product and Roadmap, the sign-up/sign-in buttons are hidden, and the homepage opens `/gallery/`.
  The hidden pages were not deleted (former homepage: `/?full=1`).
- Gallery: added `/gallery/mouse_brain/` (81 adult mouse brain coronal sections from public GEO data, 61 Xenium and 20 MERFISH/MERSCOPE):
  a thumbnail index in rostral-to-caudal order and one page per section with HistoSeg structures and candidate anatomical names
  (from markers and position; not checked against H&E or a registered atlas). New Mouse Brain group and mouse-head entry in the hub.
- Renamed the collection of annotated tissue sections to "Tissue Molecular Anatomy" (was "All Galleries (Hub)" on `/gallery/`,
  "Atlas" in the navigation and "Tissue Atlas" on the homepage). URLs are unchanged. The separate Database page keeps its name.
- Gallery hub (`/gallery/`) reorganised: the 34 pages with structure outlines come first, grouped by organ, under a
  body-map index (human figures and a mouse, with page counts per organ that link to each group). The three older
  H&E preview galleries without outlines moved to a collapsed block at the end. The "coming soon" card was removed.

## 2026-12-03
- Gallery: added `/gallery/mouse_embryo/e15_5_merfish/` (mouse E15.5 embryo, MERFISH, GEO GSM7890130; new Mouse Embryo section in the hub):
  15 HistoSeg structures with a spatial heatmap for each of the 296 panel genes. Structure names are candidate annotations
  from marker genes and shape, not yet reviewed. Single self-contained page.

## 2026-12-02
- Gallery: added two pages from Atera v1 whole-transcriptome data (fresh frozen), in the same format as the other
  structure pages (H&E + structure outlines + gene picker): `/gallery/human_brain/atera_wta_hippocampus/` and
  `/gallery/human_colorectal/atera_wta_crc/` (new Human Colorectal section in the hub).
  Colorectal structures were named by a pathologist; hippocampus names are candidate annotations, not yet reviewed.
  The gene picker offers a marker-ranked subset of the 18,049-gene panel.
- Gallery: added `/gallery/human_breast/atera_wta_breast_cancer/` (Atera v1 whole transcriptome, fresh frozen; structures named by a pathologist).

## 2026-04-08
- Added `/book/` as a live preview page for the future online RNA Pathology book.
- Linked the new Book page from the global navigation, footer, and homepage.
- Added initial placeholder content summarizing likely chapter themes from current Database, Challenge, AI Product, and roadmap material.

## 2025-12-29
- Added maintenance docs: `SITE_MAP.md`, `MAINTENANCE.md`, `CHANGELOG.md`.
- (Add your real changes here: e.g., /access 404 fix, favicon updates, dataset page styling updates.)

## 2025-12-28
- (Example) Updated dataset card pages styling and GA4 header consistency.
- (Example) Added challenge feature planning / initial page structure.

## 2025-12-27
- (Example) Set up initial site architecture (index, docs, database overview).

---
