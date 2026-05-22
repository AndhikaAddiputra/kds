# AI Developer Context: MolPK-Sim (Molar-Aware Pharmacokinetic Concentration Simulator)

## 1. Deskripsi Proyek
Proyek ini adalah **MolPK-Sim**, sebuah alat edukasi komputasi domain spesifik yang mensimulasikan farmakokinetik obat dalam darah dengan menjadikan konsep konsentrasi molar (µmol/L) sebagai inti komputasi. Sistem ini mencakup konversi dosis otomatis dari mg/kg menjadi µmol/L berdasarkan berat molekul obat dan berat badan pasien, yang diolah menggunakan pemodelan *Ordinary Differential Equations* (ODE).

## 2. Tech Stack & Dependensi
Setiap implementasi kode oleh AI harus kompatibel dengan spesifikasi `requirements.txt` berikut:
*   `numpy>=1.24` (Gunakan `numpy.trapezoid` untuk numpy >= 2.0, bukan `numpy.trapz`)
*   `scipy>=1.10` (Khususnya `scipy.integrate.solve_ivp` untuk solver ODE)
*   `pandas>=2.0`
*   `streamlit>=1.28` (Untuk antarmuka UI utama)
*   `plotly>=5.18` (Untuk visualisasi kurva interaktif)
*   `pytest>=7.4` (Untuk pengujian modul)
*   `pydantic>=2.0` (Untuk validasi skema JSON)

## 3. Struktur Direktori dan Konteks Agen (Domain Modul)
AI Developer harus memahami batas modularitas proyek yang dibagi berdasarkan peran (M1 hingga M4). Dilarang melakukan *overwrite* antar modul tanpa keperluan integrasi yang eksplisit.

### A. Modul Core (Backend & Komputasi Matematis) -> Fokus Agen M1
*   **Path:** `molpksim/core/`
*   **Aturan Kode:** 
    *   `converter.py`: Harus menangani *pipeline* konversi secara ketat: dosis (mg/kg) → mol → mmol → µmol → C0 (µmol/L).
    *   `pk_model.py`: Menyimpan rumus ODE untuk model *1-compartment* (IV dan oral) serta *2-compartment* (distribusi dan eliminasi).
    *   `ode_solver.py`: Wajib menggunakan *wrapper* `scipy.integrate.solve_ivp` sebagai *solver* numerik utama dan menyediakan fungsi untuk menghitung metrik PK (Cmax, Tmax, AUC, t½).
    *   `validator.py`: Harus memblokir input parameter yang tidak masuk akal secara biologis (seperti dosis atau berat badan negatif).

### B. Modul Data (Domain Biologi & Skema) -> Fokus Agen M2
*   **Path:** `molpksim/data/`
*   **Aturan Kode:**
    *   Gunakan struktur skema JSON yang ketat di `schema.json` yang memuat nama obat, berat molekul (`mw_g_mol`), parameter PK (`vd_L_kg`, `cl_L_h_kg`, `ke_per_h`), batas ambang batas `therapeutic_range_umol_L`, `toxic_threshold_umol_L`, dan rute pemberian.
    *   Pemuatan data (`drug_db.py`) harus mendukung filter pencarian berdasarkan model (misal: `search_by_model(type)`).

### C. Modul UI (Antarmuka Streamlit) -> Fokus Agen M3
*   **Path:** `molpksim/ui/`
*   **Aturan Kode:**
    *   Gunakan gaya arsitektur yang terpisah: `app.py` sebagai *entry point* yang mengoordinasikan *sidebar* dan diagram.
    *   `input_panel.py`: Slider untuk dosis dan berat badan harus memiliki batas aman yang mengambil referensi dari `validator.py`.
    *   `chart_panel.py`: Grafik Plotly harus interaktif, mendukung *overlay* kurva (terutama skenario multi-dosis), serta wajib menampilkan batasan garis untuk indikator MTC (Toxic) dan MEC secara jelas pada legenda.
    *   `summary_card.py`: Menampilkan tabel ringkasan dengan metrik Cmax, Tmax, AUC, dan status terapeutik visual (Terapeutik/Sub-terapeutik/Toksik).

### D. Modul Testing & CI/CD -> Fokus Agen M4
*   **Path:** `molpksim/tests/` dan `.github/workflows/`
*   **Aturan Kode:**
    *   Gunakan *framework* `pytest`. Semua fungsi di `core/` harus diuji secara independen dengan *fixture* (seperti data `sample_params.json` dan JSON obat referensi).
    *   *Action workflow* di `ci.yml` harus dipastikan dapat mengeksekusi `pytest tests/` setiap ada *push* atau *pull request*.

## 4. Konvensi Kolaborasi Git (Branching & Commits)
AI harus mengikuti standar cabang kolaborasi ini saat mengusulkan perubahan kode atau *Pull Request*:
*   `main`: Produksi, stabil, menerima *merge* hanya melalui *review* PR.
*   `dev`: *Branch* untuk integrasi harian.
*   `feat/core-pk`: *Branch* pengerjaan ODE dan konversi mol.
*   `feat/drug-db`: *Branch* pengerjaan database JSON dan *loader*.
*   `feat/ui`: *Branch* pengerjaan Streamlit.
*   `feat/tests`: *Branch* pembuatan kasus uji.

**Format Pesan Commit:** Wajib menggunakan format konvensional, misalnya: `feat: tambah model 2-compartment`, `fix: perbaiki konversi satuan ke µmol/L`, `test: unit test converter.py`, atau `docs: tambah penjelasan di pk_theory.md`.
