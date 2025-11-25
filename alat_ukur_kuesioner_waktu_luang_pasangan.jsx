import React, { useState } from "react";

// Single-file React component (default export) for a questionnaire web app
// Tailwind CSS utility classes are used for styling (no imports needed here).
// Features:
// - Presents the provided question(s) in Indonesian
// - Likert scale 1-5 with labels: Sangat Tidak Setuju -> Sangat Setuju
// - Progress and score calculation
// - Add / remove questions dynamically (for researcher use)
// - Export results as CSV and print

export default function AlatUkurKuesioner() {
  const defaultQuestions = [
    { id: 1, text: "Saya mencoba memanfaatkan seluruh waktu luang pasangan" },
    { id: 2, text: "Saya membuat orang lain paham dengan jelas bahwa pasangan saya adalah milik saya" },
    { id: 3, text: "Saya memperhatikan orang-orang yang menunjukkan ketertarikan romantis pada pasangan" },
    { id: 4, text: "Saya memeriksa barang-barang milik pasangan tanpa persetujuannya" },
    { id: 5, text: "Saya menemani pasangan kemanapun dia pergi, agar bisa mengawasinya" },
    { id: 6, text: "Saya menanyai pasangan tentang masa lalunya" },
    { id: 7, text: "Saya sering bertanya 'sedang dimana' kepada pasangan" },
    { id: 8, text: "Saya menuduh pasangan menggoda orang lain" },
    { id: 9, text: "Saya bertanya tentang pasangan pada teman-temannya tanpa sepengetahuannya" },
    { id: 10, text: "Saya meminta pasangan lebih sering menghabiskan waktu bersama daripada dengan orang lain" },
    { id: 11, text: "Saya sering menghubungi pasangan untuk menanyakan apa yang sedang dilakukan" },
  ];

  const [questions, setQuestions] = useState(defaultQuestions);
  const [responses, setResponses] = useState({});
  const [participantId, setParticipantId] = useState("");
  const [note, setNote] = useState("");

  function handleSelect(qid, value) {
    setResponses((r) => ({ ...r, [qid]: Number(value) }));
  }

  function score() {
    const vals = Object.values(responses);
    if (vals.length === 0) return null;
    const sum = vals.reduce((a, b) => a + b, 0);
    const mean = sum / questions.length;
    return { sum, mean };
  }

  function addQuestion() {
    const nextId = questions.length ? Math.max(...questions.map((q) => q.id)) + 1 : 1;
    setQuestions((qs) => [...qs, { id: nextId, text: `Pertanyaan baru ${nextId}` }]);
  }

  function removeQuestion(id) {
    setQuestions((qs) => qs.filter((q) => q.id !== id));
    setResponses((r) => {
      const copy = { ...r };
      delete copy[id];
      return copy;
    });
  }

  function updateQuestionText(id, text) {
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, text } : q)));
  }

  function exportCSV() {
    const header = ["participant_id", "question_id", "question_text", "response", "note"];
    const rows = [];
    for (const q of questions) {
      rows.push([
        participantId || "",
        q.id,
        '"' + q.text.replace(/"/g, '""') + '"',
        responses[q.id] ?? "",
        '"' + (note || "").replace(/"/g, '""') + '"',
      ].join(","));
    }
    const csv = [header.join(",")].concat(rows).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `responses_${participantId || 'anonymous'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const currentScore = score();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto bg-white shadow-md rounded-2xl p-6">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Alat Ukur — Kuesioner Perilaku Waktu Luang</h1>
            <p className="text-sm text-gray-600 mt-1">Sistem singkat untuk mengumpulkan respons (Skala Likert 1–5).</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500">Jumlah pertanyaan</div>
            <div className="font-medium text-lg">{questions.length}</div>
          </div>
        </header>

        <section className="mb-4">
          <label className="block text-sm font-medium text-gray-700">ID Partisipan (opsional)</label>
          <input
            value={participantId}
            onChange={(e) => setParticipantId(e.target.value)}
            placeholder="mis. P001"
            className="mt-1 block w-full rounded-lg border-gray-200 shadow-sm p-2"
          />
        </section>

        <form className="space-y-6">
          {questions.map((q, idx) => (
            <div key={q.id} className="border rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-start">
                <div className="w-full">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="text-sm text-gray-700">{idx + 1}. </div>
                      <textarea
                        value={q.text}
                        onChange={(e) => updateQuestionText(q.id, e.target.value)}
                        className="w-full mt-1 p-2 rounded-md border border-gray-200 bg-white"
                        rows={2}
                      />
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="text-xs text-gray-600 mb-2">Pilih jawaban (1 = Sangat Tidak Setuju, 6 = Sangat Setuju)</div>
                    <div className="grid grid-cols-5 gap-2">
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <label key={n} className="flex flex-col items-center p-2 border rounded-lg bg-white">
                          <input
                            type="radio"
                            name={`q_${q.id}`}
                            value={n}
                            checked={responses[q.id] === n}
                            onChange={(e) => handleSelect(q.id, e.target.value)}
                          />
                          <div className="text-xs mt-2">{n}</div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="ml-4 text-right">
                  <button
                    type="button"
                    onClick={() => removeQuestion(q.id)}
                    className="text-red-600 text-sm hover:underline"
                    title="Hapus pertanyaan"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700">Catatan singkat (opsional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-md border-gray-200 p-2"
              placeholder="Keterangan tambahan..."
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-x-2">
              <button
                type="button"
                onClick={addQuestion}
                className="px-4 py-2 rounded-lg border shadow-sm hover:shadow focus:outline-none"
              >
                Tambah Pertanyaan
              </button>

              <button
                type="button"
                onClick={exportCSV}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:opacity-90"
              >
                Ekspor CSV
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg border"
              >
                Cetak
              </button>
            </div>

            <div className="text-right">
              <div className="text-xs text-gray-500">Progress pengisian</div>
              <div className="font-medium">
                {Object.keys(responses).length}/{questions.length} terisi
              </div>
            </div>
          </div>

          <div className="pt-4 border-t">
            <h3 className="text-lg font-semibold">Hasil</h3>
            {currentScore ? (
              <div className="mt-2">
                <div>Jumlah skor: <strong>{currentScore.sum}</strong></div>
                <div>Rata-rata: <strong>{currentScore.mean.toFixed(2)}</strong> (skala 1–5)</div>
                <div className="text-sm text-gray-600 mt-1">Interpretasi singkat: nilai rata-rata mendekati 5 menunjukkan kecenderungan menyetujui pernyataan.</div>
              </div>
            ) : (
              <div className="mt-2 text-sm text-gray-500">Belum ada jawaban untuk dihitung.</div>
            )}
          </div>
        </form>

        <footer className="mt-6 text-xs text-gray-500">
          <div>Petunjuk: Ubah teks pertanyaan sesuai kebutuhan penelitian. Simpan CSV untuk analisis lebih lanjut.</div>
        </footer>
      </div>
    </div>
  );
}
