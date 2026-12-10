
import { useRef, useState } from "react";
import {
  Upload,
  Download,
  X,
  Image as ImageIcon,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import fileConquerLogo from "./assets/fileconquer-logo.png";
import "./JPGtoPNG";
import "./ImageToWebP.css";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_PIXELS = 40000000;

function ImageToWebP() {
  const fileInputRef = useRef(null);
  const previewUrlRef = useRef("");
  const resultUrlRef = useRef("");

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [quality, setQuality] = useState(85);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const clearResult = () => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = "";
    }

    setResult(null);
  };

  const selectFile = (selectedFile) => {
    if (!selectedFile) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)) {
      setError("Please select a JPG, JPEG, PNG or WebP image.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("Please select an image smaller than 25 MB.");
      return;
    }

    const newUrl = URL.createObjectURL(selectedFile);
    const image = new Image();

    image.onload = () => {
      if (image.width * image.height > MAX_PIXELS) {
        URL.revokeObjectURL(newUrl);
        setError("This image has too many pixels to process safely.");
        return;
      }

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }

      clearResult();

      previewUrlRef.current = newUrl;
      setPreview(newUrl);
      setFile(selectedFile);
      setError("");
    };

    image.onerror = () => {
      URL.revokeObjectURL(newUrl);
      setError("The selected image could not be opened.");
    };

    image.src = newUrl;
  };

  const convertImage = async () => {
    if (!file || !preview) return;

    setLoading(true);
    setError("");
    clearResult();

    try {
      const image = new Image();

      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error("Unable to load the selected image."));
        image.src = preview;
      });

      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Your browser could not process this image.");
      }

      context.drawImage(image, 0, 0);

      const blob = await new Promise((resolve) => {
        canvas.toBlob(resolve, "image/webp", quality / 100);
      });

      if (!blob) {
        throw new Error("Conversion failed. Please try another image.");
      }

      if (blob.type !== "image/webp") {
        throw new Error(
          "Your browser does not support WebP conversion. Please try an updated version of Chrome, Edge or Firefox."
        );
      }

      const outputUrl = URL.createObjectURL(blob);
      resultUrlRef.current = outputUrl;

      const originalSize = file.size;
      const convertedSize = blob.size;
      const difference = originalSize - convertedSize;

      setResult({
        url: outputUrl,
        blob,
        name: `${file.name.replace(/\.[^/.]+$/, "")}.webp`,
        originalSize,
        convertedSize,
        difference,
        percentage:
          originalSize > 0
            ? Math.round((difference / originalSize) * 100)
            : 0,
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
    } catch (err) {
      setError(err.message || "Something went wrong during conversion.");
    } finally {
      setLoading(false);
    }
  };

  const downloadResult = () => {
    if (!result) return;

    const link = document.createElement("a");
    link.href = result.url;
    link.download = result.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const removeFile = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }

    clearResult();

    setFile(null);
    setPreview("");
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="converter-page">
      <header className="premium-header">
        <Link to="/" className="premium-brand">
          <img src={fileConquerLogo} alt="FileConquer logo" />
          <span>File<span className="brand-red">Conquer</span></span>
        </Link>

        <nav className="premium-nav">
          <Link to="/">Home</Link>
          <a href="#how-it-works">How it works</a>
        </nav>

        <Link to="/" className="premium-home-button">
          Back to Home
        </Link>
      </header>

      <main className="premium-main">
        <div className="premium-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Image Tools</span>
          <span>/</span>
          <strong>Image to WebP</strong>
        </div>

        <section className="premium-hero">
          <div className="premium-eyebrow">
            <span className="eyebrow-dot"></span>
            IMAGE CONVERSION TOOL
          </div>

          <h1>Convert Images to <span>WebP.</span></h1>

          <p>
            Convert JPG, PNG and other supported images into modern WebP format.
            Adjust quality and download your optimized image in seconds.
          </p>

          <div className="premium-benefits">
            <span>✓ Adjustable quality</span>
            <span>✓ Smaller image files</span>
            <span>✓ Free browser processing</span>
          </div>
        </section>

        <section className="premium-workspace">
          <div className="workspace-heading">
            <div>
              <span className="workspace-label">IMAGE WORKSPACE</span>
              <h2>Convert your image</h2>
              <p>Upload an image and convert it to WebP format.</p>
            </div>

            <div className="format-badge">
              <span>JPG</span><b>·</b><span>PNG</span><b>·</b><span>WEBP</span>
            </div>
          </div>

          {!file ? (
            <div
              className="premium-upload"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                selectFile(e.dataTransfer.files?.[0]);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
            >
              <div className="upload-symbol">
                <Upload size={30} />
              </div>

              <h3>Drop your image here</h3>
              <p>or select an image from your device</p>
              <span className="premium-browse">Browse Image</span>
              <small>JPG, JPEG, PNG and WebP · Maximum file size 25 MB</small>
            </div>
          ) : (
            <>
              <div className="premium-file">
                <div className="premium-file-preview">
                  <img src={preview} alt="Original image preview" />
                </div>

                <div className="premium-file-details">
                  <strong>{file.name}</strong>
                  <span>{formatBytes(file.size)}</span>
                  <span>
                    Original dimensions: {result?.width || "—"} × {result?.height || "—"} px
                  </span>
                </div>

                <button className="premium-remove" onClick={removeFile}>
                  <X size={15} /> Remove
                </button>
              </div>

              <div className="webp-settings">
                <div className="webp-settings-heading">
                  <div>
                    <span className="workspace-label">OUTPUT SETTINGS</span>
                    <h3>WebP image quality</h3>
                    <p>Choose the balance between image quality and file size.</p>
                  </div>

                  <div className="webp-quality-value">{quality}%</div>
                </div>

                <div className="webp-quality-control">
                  <input
                    type="range"
                    min="10"
                    max="100"
                    step="5"
                    value={quality}
                    onChange={(e) => {
                      setQuality(Number(e.target.value));
                      clearResult();
                    }}
                  />

                  <div className="webp-quality-labels">
                    <span>Smaller file</span>
                    <span>Higher quality</span>
                  </div>
                </div>

                <div className="webp-quality-presets">
                  <span>Quality presets:</span>

                  <button
                    className={quality === 60 ? "active" : ""}
                    onClick={() => {
                      setQuality(60);
                      clearResult();
                    }}
                  >
                    Small
                  </button>

                  <button
                    className={quality === 80 ? "active" : ""}
                    onClick={() => {
                      setQuality(80);
                      clearResult();
                    }}
                  >
                    Balanced
                  </button>

                  <button
                    className={quality === 95 ? "active" : ""}
                    onClick={() => {
                      setQuality(95);
                      clearResult();
                    }}
                  >
                    High quality
                  </button>
                </div>

                <div className="webp-output-note">
                  <ImageIcon size={18} />
                  <span>
                    Output format: <strong>WebP (.webp)</strong>
                  </span>
                </div>
              </div>

              <button
                className="premium-convert-button"
                onClick={convertImage}
                disabled={loading}
              >
                {loading ? (
                  <span className="converting-content">
                    <span className="conversion-spinner"></span>
                    Converting to WebP...
                  </span>
                ) : (
                  "Convert to WebP"
                )}
              </button>
            </>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={(e) => {
              selectFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          {error && <p className="premium-error">{error}</p>}

          {result && (
            <div className="webp-result">
              <div className="result-status">
                <span><CheckCircle2 size={20} /></span>
                <div>
                  <strong>Your image is now in WebP format!</strong>
                  <p>
                    {result.width} × {result.height} px · {formatBytes(result.convertedSize)}
                  </p>
                </div>
              </div>

              <div className="webp-comparison">
                <div>
                  <span>Original file</span>
                  <strong>{formatBytes(result.originalSize)}</strong>
                </div>

                <div>
                  <span>WebP file</span>
                  <strong>{formatBytes(result.convertedSize)}</strong>
                </div>

                <div>
                  <span>Size change</span>
                  <strong className={result.difference >= 0 ? "webp-saved" : "webp-increased"}>
                    {result.difference >= 0
                      ? `${result.percentage}% smaller`
                      : `${Math.abs(result.percentage)}% larger`}
                  </strong>
                </div>
              </div>

              <div className="webp-result-preview">
                <img src={result.url} alt="Converted WebP preview" />
              </div>

              <p className="webp-result-filename">{result.name}</p>

              <button className="premium-convert-button" onClick={downloadResult}>
                <Download size={17} /> Download WebP Image
              </button>
            </div>
          )}
        </section>

        <div className="premium-privacy">
          <ShieldCheck size={17} />
          Your images are processed directly in your browser. They are not uploaded
          to FileConquer's servers.
        </div>

        <section className="premium-info" id="how-it-works">
          <h2>How to convert an image to WebP</h2>

          <div className="premium-info-grid">
            <article>
              <span>01</span>
              <h3>Upload your image</h3>
              <p>Select a JPG, PNG or WebP image from your device.</p>
            </article>

            <article>
              <span>02</span>
              <h3>Adjust quality</h3>
              <p>Choose your preferred WebP quality and file size balance.</p>
            </article>

            <article>
              <span>03</span>
              <h3>Download WebP</h3>
              <p>Convert your image and download the WebP file.</p>
            </article>
          </div>
        </section>
      </main>

      <footer className="premium-footer">
        <Link to="/" className="premium-brand">
          <img src={fileConquerLogo} alt="FileConquer logo" />
          <span>File<span className="brand-red">Conquer</span></span>
        </Link>

        <p>Your files. Every format. One platform.</p>
        <span>© {new Date().getFullYear()} FileConquer</span>
      </footer>
    </div>
  );
}

export default ImageToWebP;
