
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import logo from "./assets/fileconquer-logo.png";
import "./App.css";
import "./JPGtoPNG.css";

function PNGtoJPG() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [convertedUrl, setConvertedUrl] = useState("");
  const [error, setError] = useState("");
  const [converting, setConverting] = useState(false);
  const [quality, setQuality] = useState(90);
  const location = useLocation();
const navigate = useNavigate();

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
      if (convertedUrl) URL.revokeObjectURL(convertedUrl);
    };
  }, [preview, convertedUrl]);

  const selectFile = (selected) => {
    if (!selected) return;

    if (selected.type !== "image/png") {
      setError("Please select a PNG image.");
      return;
    }

    setError("");
    setConvertedUrl("");
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };
  useEffect(() => {
  const incomingFile = location.state?.file;

  if (incomingFile) {
    selectFile(incomingFile);

    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }
}, [location.key]);

  const removeFile = () => {
    setFile(null);
    setPreview("");
    setConvertedUrl("");
    setError("");
  };

  const convertImage = () => {
    if (!file) return;

    setConverting(true);
    setError("");

    const image = new Image();

    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        const context = canvas.getContext("2d");

        // JPG does not support transparency.
        // Transparent areas will become white.
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);

        context.drawImage(image, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              setError("Conversion failed. Please try again.");
              setConverting(false);
              return;
            }

            setConvertedUrl(URL.createObjectURL(blob));
            setConverting(false);
          },
          "image/jpeg",
          quality / 100
        );
      } catch {
        setError("Something went wrong during conversion.");
        setConverting(false);
      }
    };

    image.onerror = () => {
      setError("Unable to read this image.");
      setConverting(false);
    };

    image.src = preview;
  };

  const downloadImage = () => {
    if (!convertedUrl || !file) return;

    const link = document.createElement("a");
    link.href = convertedUrl;
    link.download = `${file.name.replace(/\.[^/.]+$/, "")}.jpg`;
    link.click();
  };

  return (
    <div className="converter-page">
      <header className="site-header">
        <div className="nav-container">
          <a className="brand" href="/" aria-label="FileConquer home">
            <img src={logo} alt="FileConquer logo" />
            <span>File<span className="brand-accent">Conquer</span></span>
          </a>

          <nav className="main-nav">
            <a href="/#tools">All Tools</a>
            <a href="/#how-it-works">How it works</a>
            <a href="/#features">Features</a>
            <a href="/#pricing">Pricing</a>
          </nav>

          <div className="nav-actions">
            <button className="login-button" onClick={() => window.location.href = "/"}>
              Log in
            </button>
            <a className="nav-cta" href="/#tools">
              Get Started <span>↗</span>
            </a>
          </div>
        </div>
      </header>

      <main className="premium-main">
        <div className="premium-breadcrumb">
          <a href="/">Home</a>
          <span>/</span>
          <a href="/#tools">Image Tools</a>
          <span>/</span>
          <strong>PNG to JPG</strong>
        </div>

        <section className="premium-hero">
          <span className="premium-eyebrow">
            <span className="eyebrow-dot"></span>
            FILECONQUER IMAGE TOOLS
          </span>

          <h1>
            PNG to JPG <span>Converter</span>
          </h1>

          <p>
            Convert PNG images into JPG format with adjustable quality.
            Fast, simple and private — right in your browser.
          </p>

          <div className="premium-benefits">
            <span>✓ No registration</span>
            <span>✓ No server upload</span>
            <span>✓ Free to use</span>
          </div>
        </section>

        <section className="premium-workspace">
          <div className="workspace-heading">
            <div>
              <span className="workspace-label">YOUR WORKSPACE</span>
              <h2>Convert your image</h2>
              <p>Upload a PNG file to get started.</p>
            </div>

            <div className="format-badge">
              <span>PNG</span>
              <b>→</b>
              <span>JPG</span>
            </div>
          </div>

          {!file ? (
            <label
              className="premium-upload"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                selectFile(e.dataTransfer.files[0]);
              }}
            >
              <input
                type="file"
                accept=".png,image/png"
                onChange={(e) => selectFile(e.target.files[0])}
                hidden
              />

              <div className="upload-symbol">↑</div>
              <h3>Drag and drop your PNG file here</h3>
              <p>or browse files from your computer</p>
              <span className="premium-browse">Choose a PNG file</span>
              <small>Supported format: PNG</small>
            </label>
          ) : (
            <div className="premium-file">
              <div className="premium-file-preview">
                <img src={preview} alt="Selected PNG preview" />
              </div>

              <div className="premium-file-details">
                <strong>{file.name}</strong>
                <span>{(file.size / 1024).toFixed(1)} KB</span>
                <span>PNG image</span>
              </div>

              <button className="premium-remove" onClick={removeFile}>
                Remove ×
              </button>
            </div>
          )}

          
{file && (
  <div className="quality-control">
    <div className="quality-top">
      <div>
        <span className="quality-eyebrow">OUTPUT SETTINGS</span>
        <h3>Image quality</h3>
        <p>Choose the balance between image clarity and file size.</p>
      </div>

      <div className="quality-value">
        {quality}<span>%</span>
      </div>
    </div>

    <div className="quality-slider-wrapper">
      <input
        type="range"
        min="10"
        max="100"
        step="5"
        value={quality}
        onChange={(e) => {
          setQuality(Number(e.target.value));
          setConvertedUrl("");
        }}
        className="quality-slider"
        aria-label="JPG image quality"
        style={{
          "--quality-progress": `${((quality - 10) / 90) * 100}%`
        }}
      />

      <div className="quality-scale">
        <span>10%</span>
        <span>100%</span>
      </div>
    </div>

    <div className="quality-options">
      <div className="quality-option">
        <span className="quality-option-icon">↓</span>
        <div>
          <strong>Smaller file</strong>
          <span>More compression</span>
        </div>
      </div>

      <div className="quality-option">
        <span className="quality-option-icon">✦</span>
        <div>
          <strong>Sharper image</strong>
          <span>Less compression</span>
        </div>
      </div>
    </div>
  </div>
)}


          {error && <p className="premium-error">{error}</p>}

          {file && !convertedUrl && (
            <button
              className="premium-convert-button"
              onClick={convertImage}
              disabled={converting}
            >
              {converting ? (
                <span className="converting-content">
                  <span className="conversion-spinner"></span>
                  Processing your image...
                </span>
              ) : (
                "Convert to JPG →"
              )}
            </button>
          )}

          {convertedUrl && (
            <div className="premium-result">
              <div className="result-status">
                <span>✓</span>
                <div>
                  <strong>Conversion completed!</strong>
                  <p>Your JPG image is ready to download.</p>
                </div>
              </div>

              <button className="premium-convert-button" onClick={downloadImage}>
                Download JPG ↓
              </button>

              <button className="premium-again" onClick={removeFile}>
                Convert another image
              </button>
            </div>
          )}
        </section>

        <div className="premium-privacy">
          🔒 Your image is processed locally in your browser. It is not uploaded to our server.
        </div>

        <section className="premium-info">
          <h2>How to convert PNG to JPG</h2>

          <div className="premium-info-grid">
            <article>
              <span>01</span>
              <h3>Upload your PNG</h3>
              <p>Select or drag a PNG image into the upload area.</p>
            </article>

            <article>
              <span>02</span>
              <h3>Adjust quality</h3>
              <p>Choose your preferred JPG image quality.</p>
            </article>

            <article>
              <span>03</span>
              <h3>Download JPG</h3>
              <p>Save your converted image to your device.</p>
            </article>
          </div>
        </section>
      </main>

      <footer className="premium-footer">
        <a href="/" className="premium-brand">
          <img src={logo} alt="FileConquer logo" />
          <span>File<span className="brand-red">Conquer</span></span>
        </a>

        <p>Your files. Every format. One platform.</p>
        <span>© {new Date().getFullYear()} FileConquer</span>
      </footer>
    </div>
  );
}

export default PNGtoJPG;
