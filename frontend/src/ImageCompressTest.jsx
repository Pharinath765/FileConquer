
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import logo from "./assets/fileconquer-logo.png";
import "./App.css";
import "./JPGtoPNG.css";
import "./ImageCompress.css";

function ImageCompressTest() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [resultBlob, setResultBlob] = useState(null);
  const [downloadUrl, setDownloadUrl] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [targetSize, setTargetSize] = useState("100");
  const [customSize, setCustomSize] = useState("");
  const [unit, setUnit] = useState("KB");
  const [mode, setMode] = useState("preset");
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Create image preview.
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Create download URL.
  useEffect(() => {
    if (!resultBlob) {
      setDownloadUrl("");
      return;
    }

    const url = URL.createObjectURL(resultBlob);
    setDownloadUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [resultBlob]);

  // Receive file from homepage.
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

  // Format file size.
  const formatSize = (bytes) => {
    if (bytes < 1024) {
      return `${bytes} Bytes`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Detect and select supported images.
  const selectFile = (selectedFile) => {
    if (!selectedFile) return;

    const isJpeg =
      selectedFile.type === "image/jpeg" ||
      /\.(jpg|jpeg)$/i.test(selectedFile.name);

    const isPng =
      selectedFile.type === "image/png" ||
      /\.png$/i.test(selectedFile.name);

    if (!isJpeg && !isPng) {
      setError("Please select a JPG, JPEG or PNG image.");
      return;
    }

    if (selectedFile.size > 20 * 1024 * 1024) {
      setError("Image size must not exceed 20 MB.");
      return;
    }

    setFile(selectedFile);
    setResultBlob(null);
    setError("");
    setMessage("");
  };

  // Remove selected image.
  const removeFile = () => {
    setFile(null);
    setResultBlob(null);
    setError("");
    setMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Get target size in KB.
  const getTargetSize = () => {
    if (mode === "preset") {
      return Number(targetSize);
    }

    const value = Number(customSize);

    if (!Number.isFinite(value) || value <= 0) {
      return null;
    }

    const sizeInKB = unit === "MB" ? value * 1024 : value;

    if (sizeInKB < 1 || sizeInKB > 20480) {
      return null;
    }

    return Math.round(sizeInKB);
  };

  // Compress image using Java backend.
  const compressImage = async () => {
    if (!file) return;

    const targetSizeKB = getTargetSize();

    if (!targetSizeKB) {
      setError("Enter a valid target size between 1 KB and 20 MB.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setResultBlob(null);

    try {
      const formData = new FormData();

      formData.append("file", file);
      formData.append("targetSizeKB", targetSizeKB);

      const response = await fetch(
        "https://fileconquer-backend.onrender.com/api/images/compress",
        {
          method: "POST",
          body: formData,
        }
      );

      if (response.status === 422) {
        setError(
          "The selected target size cannot be reached with this image. Try a larger target size."
        );
        return;
      }

      if (response.status === 413) {
        setError("Image size exceeds the 20 MB upload limit.");
        return;
      }

      if (!response.ok) {
        throw new Error(
          "Compression failed. Please check the image and try again."
        );
      }

      const blob = await response.blob();

      if (!blob.size) {
        throw new Error("The backend returned an empty image.");
      }

      setResultBlob(blob);

      if (blob.size < file.size) {
        setMessage("Your image has been compressed successfully!");
      } else {
        setMessage("Your image already meets the selected target size.");
      }

    } catch (err) {
      setError(
        err.message || "Something went wrong during compression."
      );
    } finally {
      setLoading(false);
    }
  };

  // Download while preserving the original format.
  const downloadImage = () => {
    if (!downloadUrl || !file) return;

    const extension = /\.png$/i.test(file.name) ? "png" : "jpg";

    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download =
      `${file.name.replace(/\.[^/.]+$/, "")}-compressed.${extension}`;

    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // Compression statistics.
  const savedBytes = resultBlob
    ? Math.max(0, file.size - resultBlob.size)
    : 0;

  const savedPercentage =
    resultBlob && file.size > 0
      ? Math.max(
          0,
          ((file.size - resultBlob.size) / file.size) * 100
        )
      : 0;

  const imageFormat = file
    ? (/\.png$/i.test(file.name) ? "PNG" : "JPEG")
    : "";

  return (
    <div className="converter-page">

      {/* HEADER */}
      <header className="site-header">
        <div className="nav-container">

          <a className="brand" href="/" aria-label="FileConquer home">
            <img src={logo} alt="FileConquer logo" />

            <span>
              File<span className="brand-accent">Conquer</span>
            </span>
          </a>

          <nav className="main-nav">
            <a href="/#tools">All Tools</a>
            <a href="/#how-it-works">How it works</a>
            <a href="/#features">Features</a>
            <a href="/#pricing">Pricing</a>
          </nav>

          <div className="nav-actions">
            <button
              className="login-button"
              onClick={() => (window.location.href = "/")}
            >
              Log in
            </button>

            <a className="nav-cta" href="/#tools">
              Get Started <span>↗</span>
            </a>
          </div>

        </div>
      </header>

      <main className="premium-main">

        {/* BREADCRUMB */}
        <div className="premium-breadcrumb">
          <a href="/">Home</a>
          <span>/</span>
          <a href="/#tools">Image Tools</a>
          <span>/</span>
          <strong>Image Compressor</strong>
        </div>

        {/* HERO */}
        <section className="premium-hero">

          <span className="premium-eyebrow">
            <span className="eyebrow-dot"></span>
            FILECONQUER IMAGE TOOLS
          </span>

          <h1>
            Image <span>Compressor</span>
          </h1>

          <p>
            Reduce image file size with precision. Choose your target
            size, compress your image and download the result.
          </p>

          <div className="premium-benefits">
            <span>✓ Target-size compression</span>
            <span>✓ Custom size control</span>
            <span>✓ Free to use</span>
          </div>

        </section>

        {/* WORKSPACE */}
        <section className="premium-workspace">

          <div className="workspace-heading">

            <div>
              <span className="workspace-label">
                YOUR WORKSPACE
              </span>

              <h2>Compress your image</h2>

              <p>
                Upload an image and choose your preferred output size.
              </p>
            </div>

            <div className="format-badge">
              <span>IMAGE</span>
              <b>↓</b>
              <span>SMALLER</span>
            </div>

          </div>

          {/* UPLOAD */}
          {!file ? (
            <label
              className={`premium-upload ${dragActive ? "upload-active" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={(event) => {
                event.preventDefault();
                setDragActive(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setDragActive(false);
                selectFile(event.dataTransfer.files[0]);
              }}
            >

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                onChange={(event) => {
                  selectFile(event.target.files[0]);
                  event.target.value = "";
                }}
                hidden
              />

              <div className="upload-symbol">↑</div>

              <h3>Drag and drop your image here</h3>

              <p>or browse files from your computer</p>

              <span className="premium-browse">
                Choose an image
              </span>

              <small>Supported formats: JPG, JPEG, PNG · Maximum: 20 MB</small>

            </label>
          ) : (
            <div className="premium-file">

              <div className="premium-file-preview">
                <img src={preview} alt="Selected image preview" />
              </div>

              <div className="premium-file-details">
                <strong>{file.name}</strong>
                <span>{formatSize(file.size)}</span>
                <span>{imageFormat} image · Ready to compress</span>
              </div>

              <button
                className="premium-remove"
                onClick={removeFile}
              >
                Remove ×
              </button>

            </div>
          )}

          {/* SETTINGS */}
          {file && (
            <div className="compression-settings">

              <div className="compression-settings-heading">
                <div>
                  <span className="quality-eyebrow">
                    OUTPUT SETTINGS
                  </span>

                  <h3>Choose target file size</h3>

                  <p>
                    Set the maximum size you want your compressed image to reach.
                  </p>
                </div>
              </div>

              <div className="compression-mode">

                <button
                  className={mode === "preset" ? "active" : ""}
                  onClick={() => {
                    setMode("preset");
                    setError("");
                  }}
                >
                  Preset sizes
                </button>

                <button
                  className={mode === "custom" ? "active" : ""}
                  onClick={() => {
                    setMode("custom");
                    setError("");
                  }}
                >
                  Custom size
                </button>

              </div>

              {mode === "preset" ? (
                <div className="compression-field">

                  <label htmlFor="target-size">
                    Select target size
                  </label>

                  <select
                    id="target-size"
                    value={targetSize}
                    onChange={(event) =>
                      setTargetSize(event.target.value)
                    }
                  >
                    <option value="50">50 KB</option>
                    <option value="100">100 KB</option>
                    <option value="250">250 KB</option>
                    <option value="500">500 KB</option>
                    <option value="1024">1 MB</option>
                    <option value="2048">2 MB</option>
                    <option value="5120">5 MB</option>
                    <option value="10240">10 MB</option>
                    <option value="20480">20 MB</option>
                  </select>

                </div>
              ) : (
                <div className="compression-field">

                  <label htmlFor="custom-target">
                    Enter your target size
                  </label>

                  <div className="compression-custom-input">

                    <input
                      id="custom-target"
                      type="number"
                      min="0"
                      step="any"
                      placeholder="Enter size"
                      value={customSize}
                      onChange={(event) =>
                        setCustomSize(event.target.value)
                      }
                    />

                    <select
                      value={unit}
                      onChange={(event) =>
                        setUnit(event.target.value)
                      }
                      aria-label="Target size unit"
                    >
                      <option value="KB">KB</option>
                      <option value="MB">MB</option>
                    </select>

                  </div>

                  <small>
                    Minimum 1 KB · Maximum 20 MB
                  </small>

                </div>
              )}

              <div className="compression-hint">
                <span>✦</span>

                <p>
                  FileConquer automatically adjusts compression settings
                  to approach your selected target size.
                </p>
              </div>

            </div>
          )}

          {/* ERROR */}
          {error && (
            <p className="premium-error">{error}</p>
          )}

          {/* COMPRESS */}
          {file && !resultBlob && (
            <button
              className="premium-convert-button"
              onClick={compressImage}
              disabled={loading}
            >
              {loading ? (
                <span className="converting-content">
                  <span className="conversion-spinner"></span>
                  Compressing your image...
                </span>
              ) : (
                "Compress Image →"
              )}
            </button>
          )}

          {/* RESULT */}
          {resultBlob && (
            <div className="premium-result compression-result">

              <div className="result-status">
                <span>✓</span>

                <div>
                  <strong>Compression completed!</strong>
                  <p>{message}</p>
                </div>
              </div>

              <div className="compression-comparison">

                <div className="comparison-item">
                  <span>Original size</span>
                  <strong>{formatSize(file.size)}</strong>
                </div>

                <div className="comparison-arrow">→</div>

                <div className="comparison-item">
                  <span>Compressed size</span>
                  <strong>{formatSize(resultBlob.size)}</strong>
                </div>

                <div className="comparison-item comparison-saved">
                  <span>Space saved</span>
                  <strong>{formatSize(savedBytes)}</strong>
                </div>

              </div>

              {savedBytes > 0 && (
                <div className="compression-success-note">
                  {savedPercentage.toFixed(1)}% smaller than the original image.
                </div>
              )}

              <button
                className="premium-convert-button"
                onClick={downloadImage}
              >
                Download Compressed Image ↓
              </button>

              <button
                className="premium-again"
                onClick={removeFile}
              >
                Compress another image
              </button>

            </div>
          )}

        </section>

        {/* PRIVACY */}
        <div className="premium-privacy">
          🔒 Your image is processed by the FileConquer backend.
          It is not stored in a personal file library.
        </div>

        {/* HOW IT WORKS */}
        <section className="premium-info">

          <h2>How to compress an image</h2>

          <div className="premium-info-grid">

            <article>
              <span>01</span>
              <h3>Upload your image</h3>
              <p>
                Select or drag an image into the upload workspace.
              </p>
            </article>

            <article>
              <span>02</span>
              <h3>Choose target size</h3>
              <p>
                Select a preset size or enter your own custom target.
              </p>
            </article>

            <article>
              <span>03</span>
              <h3>Download compressed image</h3>
              <p>
                Review the file size comparison and download your result.
              </p>
            </article>

          </div>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="premium-footer">

        <a href="/" className="premium-brand">
          <img src={logo} alt="FileConquer logo" />

          <span>
            File<span className="brand-red">Conquer</span>
          </span>
        </a>

        <p>Your files. Every format. One platform.</p>

        <span>
          © {new Date().getFullYear()} FileConquer
        </span>

      </footer>

    </div>
  );
}

export default ImageCompressTest;
