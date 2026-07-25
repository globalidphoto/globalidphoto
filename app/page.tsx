"use client";

import { useState } from "react";
import jsPDF from "jspdf";

export default function Home() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [country, setCountry] = useState("togo");
  const [sheetCount, setSheetCount] = useState(2);
  const [bgColor, setBgColor] = useState("transparent");
  const [scale, setScale] = useState(100);
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(0);
  const [rotation, setRotation] = useState(0);

  const countries = {
    togo: { name: "🇹🇬 Togo", width: 35, height: 45 },
    usa: { name: "US USA", width: 51, height: 51 },
    france: { name: "FR France", width: 35, height: 45 },
  };

  const selectedCountry = countries[country as keyof typeof countries];

  const handleUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);

    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await fetch("/api/remove-bg", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        alert("Erreur suppression fond");
        setLoading(false);
        return;
      }

      const blob = await response.blob();
      setImageSrc(URL.createObjectURL(blob));
    } catch (error) {
      alert("Erreur serveur");
    }

    setLoading(false);
  };

  const handleDownload = () => {
    if (!imageSrc) return;

    const img = new Image();
    img.src = imageSrc;

    img.onload = () => {
      const DPI = 300;
      const mmToPx = (mm: number) => Math.round((mm * DPI) / 25.4);

      // ✅ Format papier 10 x 15 cm
      const isUsaSquare =
  selectedCountry.width === 51 && selectedCountry.height === 51;

const useLargePaper = isUsaSquare && sheetCount > 2;

const paperW = mmToPx(useLargePaper ? 130 : 100);
const paperH = mmToPx(useLargePaper ? 180 : 150);

      // ✅ Taille réelle de la photo
      const photoW = mmToPx(selectedCountry.width);
      const photoH = mmToPx(selectedCountry.height);
      const gap = mmToPx(5);

      let cols = 2;

if (isUsaSquare && sheetCount === 2) {
  cols = 1;
}
      const rows = Math.ceil(sheetCount / cols);

      const gridW = cols * photoW + (cols - 1) * gap;
      const gridH = rows * photoH + (rows - 1) * gap;

      const startX = Math.round((paperW - gridW) / 2);
      const startY = Math.round((paperH - gridH) / 2);

      const canvas = document.createElement("canvas");
      canvas.width = paperW;
      canvas.height = paperH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Fond
      if (bgColor !== "transparent") {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, paperW, paperH);
      }

      let index = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (index >= sheetCount) break;

          const x = startX + c * (photoW + gap);
          const y = startY + r * (photoH + gap);

          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, photoW, photoH);
          ctx.clip();

          const drawWidth = photoW * (scale / 100);
          const drawHeight = photoH * (scale / 100);
          const offsetX =
            x + (photoW - drawWidth) / 2 + (posX * photoW) / 100;
          const offsetY =
            y + (photoH - drawHeight) / 2 + (posY * photoH) / 100;

          ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
          ctx.restore();

          // ✅ Cadre bleu
          ctx.strokeStyle = "#1e3a8a";
          ctx.lineWidth = 3;
          ctx.strokeRect(x, y, photoW, photoH);

          index++;
        }
      }

      const link = document.createElement("a");
      link.download = `planche-${sheetCount}-${country}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
  };
  const handleDownloadPDF = () => {
  if (!imageSrc) return;

  const img = new Image();
  img.src = imageSrc;

  img.onload = () => {
    const DPI = 300;
    const mmToPx = (mm: number) => Math.round((mm * DPI) / 25.4);

    const isUsaSquare =
      selectedCountry.width === 51 && selectedCountry.height === 51;

    const useLargePaper = isUsaSquare && sheetCount > 2;

    const paperW = mmToPx(useLargePaper ? 130 : 100);
    const paperH = mmToPx(useLargePaper ? 180 : 150);

    const photoW = mmToPx(selectedCountry.width);
    const photoH = mmToPx(selectedCountry.height);
    const gap = mmToPx(5);

    let cols = 2;
    if (isUsaSquare && sheetCount === 2) cols = 1;

    const rows = Math.ceil(sheetCount / cols);

    const gridW = cols * photoW + (cols - 1) * gap;
    const gridH = rows * photoH + (rows - 1) * gap;

    const startX = Math.round((paperW - gridW) / 2);
    const startY = Math.round((paperH - gridH) / 2);

    const canvas = document.createElement("canvas");
    canvas.width = paperW;
    canvas.height = paperH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (bgColor !== "transparent") {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, paperW, paperH);
    }

    let index = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (index >= sheetCount) break;

        const x = startX + c * (photoW + gap);
        const y = startY + r * (photoH + gap);

        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, photoW, photoH);
        ctx.clip();

        const drawWidth = photoW * (scale / 100);
        const drawHeight = photoH * (scale / 100);
        const offsetX =
          x + (photoW - drawWidth) / 2 + (posX * photoW) / 100;
        const offsetY =
          y + (photoH - drawHeight) / 2 + (posY * photoH) / 100;

        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
        ctx.restore();

        ctx.strokeStyle = "#1e3a8a";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, photoW, photoH);

        index++;
      }
    }

    const paperWmm = useLargePaper ? 130 : 100;
const paperHmm = useLargePaper ? 180 : 150;

const pdf = new jsPDF({
  orientation: paperWmm > paperHmm ? "landscape" : "portrait",
  unit: "mm",
  format: [paperWmm, paperHmm],
});

    const imgData = canvas.toDataURL("image/png");

    pdf.addImage(imgData, "PNG", 0, 0, paperWmm, paperHmm);
    pdf.save(`planche-${sheetCount}-${country}.pdf`);
  };
};
  const previewBackground =
    bgColor === "transparent"
      ? {
          backgroundImage: `
            linear-gradient(45deg, #ccc 25%, transparent 25%),
            linear-gradient(-45deg, #ccc 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #ccc 75%),
            linear-gradient(-45deg, transparent 75%, #ccc 75%)
          `,
          backgroundSize: "20px 20px",
        }
      : { backgroundColor: bgColor };

  return (
    <main className="min-h-screen flex flex-col items-center p-10 bg-gradient-to-br from-blue-50 via-white to-gray-100">
      <div className="text-center mb-8">
  <h1 className="text-5xl font-extrabold text-gray-800">
    🌍 GlobalIDPhoto
  </h1>
  <p className="text-gray-500 mt-2">
    Create professional passport & ID photos instantly
  </p>
</div>

      <div className="bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-xl w-full max-w-md space-y-5 border border-gray-200">
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="w-full p-2 border rounded"
        >
          {Object.entries(countries).map(([key, value]) => (
            <option key={key} value={key}>
              {value.name} ({value.width}x{value.height})
            </option>
          ))}
        </select>

        <select
          value={sheetCount}
          onChange={(e) => setSheetCount(Number(e.target.value))}
          className="w-full p-2 border rounded"
        >
          <option value={2}>2 photos</option>
          <option value={4}>4 photos</option>
          <option value={6}>6 photos</option>
        </select>

        <select
          value={bgColor}
          onChange={(e) => setBgColor(e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="transparent">Fond transparent</option>
          <option value="#ffffff">Blanc</option>
          <option value="#87ceeb">Bleu clair</option>
          <option value="#ff0000">Rouge</option>
          <option value="#00ff00">Vert</option>
        </select>

        <input
          type="color"
          value={bgColor === "transparent" ? "#ffffff" : bgColor}
          onChange={(e) => setBgColor(e.target.value)}
          className="w-full h-10 mt-2"
        />
      </div>

      <label className="mt-6 bg-blue-600 hover:bg-blue-700 transition-all duration-200 text-white px-8 py-3 rounded-lg shadow-md hover:shadow-lg cursor-pointer font-semibold tracking-wide">
        {loading ? "Processing..." : "Upload Photo"}
        <input
          type="file"
          accept="image/*"
          onChange={handleUpload}
          className="hidden"
        />
      </label>

      {imageSrc && (
        <>
          <div
            style={{
              width: "260px",
              height: `${260 *
                (selectedCountry.height / selectedCountry.width)}px`,
              overflow: "hidden",
              borderRadius: "8px",
              marginTop: "30px",
              position: "relative",
              ...previewBackground,
            }}
          >
            <img
              src={imageSrc}
              style={{
                position: "absolute",
                top: `calc(50% + ${posY}%)`,
                left: `calc(50% + ${posX}%)`,
                transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${scale / 100})`,
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>

          <div className="mt-6 w-full max-w-md space-y-4">
            <label>Zoom ({scale}%)</label>
            <input
              type="range"
              min="50"
              max="200"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="w-full"
            />

            <label>Gauche / Droite ({posX})</label>
            <input
              type="range"
              min="-50"
              max="50"
              value={posX}
              onChange={(e) => setPosX(Number(e.target.value))}
              className="w-full"
            />

            <label>Haut / Bas ({posY})</label>
            <input
              type="range"
              min="-50"
              max="50"
              value={posY}
              onChange={(e) => setPosY(Number(e.target.value))}
              className="w-full"
            />

            <label>Rotation ({rotation}°)</label>
            <input
              type="range"
              min="-30"
              max="30"
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="mt-6 text-center font-semibold">
            Aperçu planche ({sheetCount} photos)
          </div>

          <div
            style={{
              marginTop: "20px",
              padding: "20px",
              ...(bgColor === "transparent"
                ? {
                    backgroundImage: `
                      linear-gradient(45deg, #ccc 25%, transparent 25%),
                      linear-gradient(-45deg, #ccc 25%, transparent 25%),
                      linear-gradient(45deg, transparent 75%, #ccc 75%),
                      linear-gradient(-45deg, transparent 75%, #ccc 75%)
                    `,
                    backgroundSize: "20px 20px",
                  }
                : { backgroundColor: bgColor }),
              display: "grid",
              gap: "20px",
              justifyContent: "center",
              gridTemplateColumns:
                sheetCount === 2
                  ? "repeat(2, 1fr)"
                  : sheetCount === 4
                  ? "repeat(2, 1fr)"
                  : "repeat(3, 1fr)",
              maxWidth: "600px",
            }}
          >
            {Array.from({ length: sheetCount }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: "150px",
                  height: `${150 *
                    (selectedCountry.height / selectedCountry.width)}px`,
                  overflow: "hidden",
                  borderRadius: "6px",
                  position: "relative",
                  border: "2px solid #1e3a8a",
                }}
              >
                <img
                  src={imageSrc}
                  style={{
                    position: "absolute",
                    top: `calc(50% + ${posY}%)`,
                    left: `calc(50% + ${posX}%)`,
                    transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${scale / 100})`,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              </div>
            ))}
          </div>

          <button
            onClick={handleDownload}
            className="mt-6 bg-green-600 hover:bg-green-700 transition-all duration-200 text-white px-10 py-3 rounded-xl shadow-md hover:shadow-xl font-semibold tracking-wide"
          >
            Télécharger Planche
          </button>
          <button
  onClick={handleDownloadPDF}
  className="mt-4 bg-gray-800 hover:bg-gray-900 transition-all duration-200 text-white px-10 py-3 rounded-xl shadow-md hover:shadow-xl font-semibold tracking-wide"
>
  Télécharger en PDF
</button>
        </>
      )}
    </main>
   
  );
}