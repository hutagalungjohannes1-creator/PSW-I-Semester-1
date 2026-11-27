const judul = document.querySelector("h1");
const daftar = document.querySelector("#daftar");
const pesan = document.querySelector("#pesan");
const form = document.querySelector("#form-peserta");
const namaInput = document.querySelector("#nama");
const resetBtn = document.querySelector("#reset");
const greetingBtn = document.querySelector("#greeting-button");

console.log("Hasil selector h1:", judul);
console.log("Hasil selector #daftar:", daftar);

const KEY = "pswi.peserta.v1";

let peserta = [
    { id: 1, nama: "Rina" },
    { id: 2, nama: "Budi" }
];

let editId = null;
let statusPesan = "";
let modeErrorStorage = false;

function setStatus(teks, dariErrorStorage = false) {
    statusPesan = teks;
    modeErrorStorage = dariErrorStorage;
    pesan.textContent = statusPesan;
    pesan.classList.toggle("pesan-error", dariErrorStorage);
}

function simpan() {
    try {
        localStorage.setItem(KEY, JSON.stringify(peserta));
        modeErrorStorage = false;
        return true;
    } catch (error) {
        console.error("Gagal menyimpan ke localStorage:", error);
        setStatus("Gagal menyimpan perubahan ke penyimpanan lokal.", true);
        return false;
    }
}

// Baca dan validasi data awal dari localStorage
try {
    const raw = localStorage.getItem(KEY);
    if (raw !== null) {
        const data = JSON.parse(raw);
        if (
            !Array.isArray(data) ||
            !data.every(
                (p) =>
                    p !== null &&
                    typeof p === "object" &&
                    Number.isInteger(p.id) &&
                    p.id > 0 &&
                    typeof p.nama === "string" &&
                    p.nama.trim().length > 0
            )
        ) {
            throw new Error("Data peserta tidak sesuai");
        }
        if (new Set(data.map((p) => p.id)).size !== data.length) {
            throw new Error("ID peserta ganda");
        }
        peserta = data;
    } else {
        simpan();
    }
} catch (error) {
    console.error("Validasi localStorage gagal:", error);
    peserta = [];
    setStatus("Data lokal bermasalah. Periksa atau reset key latihan.", true);
}

let berikutnya = peserta.reduce((max, p) => Math.max(max, p.id), 0) + 1;

function ubahNama(id, nama) {
    const bersih = String(nama ?? "").trim();
    if (!bersih) {
        setStatus("Nama perubahan tidak boleh kosong", false);
        return false;
    }

    let ditemukan = false;
    peserta = peserta.map((p) => {
        if (p.id === id) {
            ditemukan = true;
            return { ...p, nama: bersih };
        }
        return p;
    });

    if (!ditemukan) {
        setStatus(`Peserta dengan ID ${id} tidak ditemukan`, false);
        return false;
    }

    editId = null;
    const tersimpan = simpan();
    if (tersimpan) {
        setStatus(`Nama peserta #${id} diperbarui menjadi "${bersih}"`, false);
    }
    render();
    return tersimpan;
}

function render() {
    daftar.replaceChildren();

    for (const p of peserta) {
        const li = document.createElement("li");

        if (editId === p.id) {
            const inputEdit = document.createElement("input");
            inputEdit.type = "text";
            inputEdit.className = "input-edit";
            inputEdit.value = p.nama;
            inputEdit.setAttribute("aria-label", `Ubah nama untuk ${p.nama}`);

            const btnSimpan = document.createElement("button");
            btnSimpan.type = "button";
            btnSimpan.textContent = "Simpan";
            btnSimpan.dataset.id = String(p.id);
            btnSimpan.dataset.aksi = "simpan-edit";

            const btnBatal = document.createElement("button");
            btnBatal.type = "button";
            btnBatal.textContent = "Batal";
            btnBatal.dataset.id = String(p.id);
            btnBatal.dataset.aksi = "batal-edit";

            const grupAksi = document.createElement("div");
            grupAksi.className = "item-aksi";
            grupAksi.append(btnSimpan, btnBatal);

            li.append(inputEdit, grupAksi);
            daftar.append(li);
            inputEdit.focus();
            continue;
        }

        const namaSpan = document.createElement("span");
        namaSpan.className = "nama-peserta";
        namaSpan.textContent = p.nama;

        const btnEdit = document.createElement("button");
        btnEdit.type = "button";
        btnEdit.textContent = `Edit ${p.nama}`;
        btnEdit.dataset.id = String(p.id);
        btnEdit.dataset.aksi = "edit";

        const btnHapus = document.createElement("button");
        btnHapus.type = "button";
        btnHapus.textContent = `Hapus ${p.nama}`;
        btnHapus.dataset.id = String(p.id);
        btnHapus.dataset.aksi = "hapus";

        const grupAksi = document.createElement("div");
        grupAksi.className = "item-aksi";
        grupAksi.append(btnEdit, btnHapus);

        li.append(namaSpan, grupAksi);
        daftar.append(li);
    }

    if (statusPesan) {
        pesan.textContent = statusPesan;
    } else {
        pesan.textContent = peserta.length ? "" : "Belum ada peserta";
    }
}

// Tambah peserta baru
form.addEventListener("submit", (event) => {
    event.preventDefault();
    const nama = String(new FormData(form).get("nama") ?? "").trim();

    if (!nama) {
        setStatus("Nama harus diisi", false);
        namaInput.focus();
        return;
    }

    const itemBaru = { id: berikutnya++, nama };
    peserta.push(itemBaru);

    if (simpan()) {
        setStatus(`Peserta "${nama}" ditambahkan`, false);
    }
    render();
    form.reset();
    namaInput.focus();
});

// Event delegation untuk edit, simpan edit, batal edit, dan hapus
daftar.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-id][data-aksi]");
    if (!btn || !daftar.contains(btn)) return;

    const id = Number(btn.dataset.id);
    const aksi = btn.dataset.aksi;

    if (aksi === "edit") {
        editId = id;
        render();
        return;
    }

    if (aksi === "batal-edit") {
        editId = null;
        setStatus("Perubahan nama dibatalkan", false);
        render();
        return;
    }

    if (aksi === "simpan-edit") {
        const li = btn.closest("li");
        const inputEdit = li?.querySelector(".input-edit");
        ubahNama(id, inputEdit ? inputEdit.value : "");
        return;
    }

    if (aksi === "hapus") {
        const target = peserta.find((p) => p.id === id);
        peserta = peserta.filter((p) => p.id !== id);
        if (editId === id) {
            editId = null;
        }
        if (simpan()) {
            setStatus(target ? `Peserta "${target.nama}" dihapus` : "Peserta dihapus", false);
        }
        render();
    }
});

// Reset hanya data latihan pada KEY
resetBtn.addEventListener("click", () => {
    if (!window.confirm("Hapus hanya data peserta latihan?")) return;

    try {
        localStorage.removeItem(KEY);
        peserta = [];
        editId = null;
        berikutnya = 1;
        setStatus("Data latihan direset", false);
        render();
        namaInput.focus();
    } catch (error) {
        console.error("Gagal mereset data:", error);
        setStatus("Reset gagal", true);
    }
});

greetingBtn.addEventListener("click", () => {
    setStatus(`Halo! Saat ini ada ${peserta.length} peserta terdaftar.`, false);
});

render();