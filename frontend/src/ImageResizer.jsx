
import { useEffect, useRef, useState } from "react";
import {
  Upload,
  Download,
  X,
  Lock,
  Unlock,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  ChevronDown,
  Image as ImageIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import FileConquerLogo from "./assets/fileconquer-logo.png";
import "./ImageResizer.css";

const presets = [
  { label: "50%", value: 0.5 },
  { label: "75%", value: 0.75 },
  { label: "Original", value: 1 },
];

const FORMATS = [
  { label: "JPG", value: "image/jpeg", description: "Smaller file size" },
  { label: "PNG", value: "image/png", description: "Supports transparency" },
  { label: "WebP", value: "image/webp", description: "Modern web format" },
];

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_PIXELS = 40000000;
const MAX_DIMENSION = 12000;

function ImageResizer() {
  const fileInputRef = useRef(null);
  const formatDropdownRef = useRef(null);
  const previewUrlRef = useRef("");
  const resultUrlRef = useRef("");

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [originalWidth, setOriginalWidth] = useState(0);
  const [originalHeight, setOriginalHeight] = useState(0);
  const [keepRatio, setKeepRatio] = useState(true);
  const [format, setFormat] = useState("image/jpeg");
  const [quality, setQuality] = useState(90);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formatMenuOpen, setFormatMenuOpen] = useState(false);

  // Clean up temporary image URLs when the component is removed.
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }

      if (resultUrlRef.current) {
        URL.revokeObjectURL(resultUrlRef.current);
      }
    };
  }, []);

  // Close the custom dropdown when clicking outside it.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        formatDropdownRef.current &&
        !formatDropdownRef.current.contains(event.target)
      ) {
        setFormatMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setFormatMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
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

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(
        selectedFile.type
      )
    ) {
      setError("Please select a JPG, PNG or WebP image.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("Please select an image smaller than 25 MB.");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    const image = new Image();

    image.onload = () => {
      if (image.width * image.height > MAX_PIXELS) {
        URL.revokeObjectURL(objectUrl);
        setError("This image has too many pixels to process safely.");
        return;
      }

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }

      clearResult();

      previewUrlRef.current = objectUrl;

      setFile(selectedFile);
      setPreview(objectUrl);
      setOriginalWidth(image.width);
      setOriginalHeight(image.height);
      setWidth(String(image.width));
      setHeight(String(image.height));
      setFormat(selectedFile.type);
      setKeepRatio(true);
      setError("");
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setError("The selected image could not be opened.");
    };

    image.src = objectUrl;

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const changeWidth = (value) => {
    setWidth(value);
    clearResult();
    setError("");

    if (keepRatio && value !== "" && Number(value) > 0) {
      setHeight(
        String(
          Math.max(
            1,
            Math.round(
              (Number(value) * originalHeight) / originalWidth
            )
          )
        )
      );
    }
  };

  const changeHeight = (value) => {
    setHeight(value);
    clearResult();
    setError("");

    if (keepRatio && value !== "" && Number(value) > 0) {
      setWidth(
        String(
          Math.max(
            1,
            Math.round(
              (Number(value) * originalWidth) / originalHeight
            )
          )
        )
      );
    }
  };

  const applyPreset = (scale) => {
    setWidth(String(Math.max(1, Math.round(originalWidth * scale))));
    setHeight(String(Math.max(1, Math.round(originalHeight * scale))));
    clearResult();
    setError("");
  };

  const resizeImage = async () => {
    if (!file || !preview || loading) return;

    const newWidth = Number(width);
    const newHeight = Number(height);

    if (
      !Number.isInteger(newWidth) ||
      !Number.isInteger(newHeight) ||
      newWidth < 1 ||
      newHeight < 1
    ) {
      setError("Enter valid width and height values.");
      return;
    }

    if (
      newWidth > MAX_DIMENSION ||
      newHeight > MAX_DIMENSION ||
      newWidth * newHeight > MAX_PIXELS
    ) {
      setError(
        "Maximum output is 12,000 pixels per side and 40 million total pixels."
      );
      return;
    }

    setLoading(true);
    setError("");
    clearResult();

    try {
      const image = new Image();

      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () =>
          reject(new Error("Unable to load the original image."));
        image.src = preview;
      });

      const canvas = document.createElement("canvas");
      canvas.width = newWidth;
      canvas.height = newHeight;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Your browser could not process this image.");
      }

      // JPEG does not support transparency.
      if (format === "image/jpeg") {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, newWidth, newHeight);
      }

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";

      context.drawImage(image, 0, 0, newWidth, newHeight);

      const blob = await new Promise((resolve) => {
        canvas.toBlob(
          resolve,
          format,
          format === "image/png" ? undefined : quality / 100
        );
      });

      if (!blob) {
        throw new Error("Image resizing failed. Please try another format.");
      }

      // Use the actual generated format for the downloaded filename.
      const actualFormat = blob.type || format;

      const extension =
        actualFormat === "image/png"
          ? "png"
          : actualFormat === "image/webp"
          ? "webp"
          : "jpg";

      const outputUrl = URL.createObjectURL(blob);
      resultUrlRef.current = outputUrl;

      setResult({
        url: outputUrl,
        blob,
        name: `${file.name.replace(/\.[^/.]+$/, "")}-resized.${extension}`,
        width: newWidth,
        height: newHeight,
      });
    } catch (err) {
      setError(
        err.message || "Something went wrong while resizing."
      );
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
    setWidth("");
    setHeight("");
    setOriginalWidth(0);
    setOriginalHeight(0);
    setError("");
    setFormatMenuOpen(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const selectedFormat =
    FORMATS.find((item) => item.value === format) || FORMATS[0];

  return (
    <div className="resizer-page">
      {/* HEADER */}

      <header className="resizer-header">
        <Link to="/" className="resizer-brand">
          <img src={FileConquerLogo} alt="FileConquer logo" />
          <span>
            File<span>Conquer</span>
          </span>
        </Link>

        <nav className="resizer-nav">
          <Link to="/">Home</Link>
          <a href="#how-it-works">How it works</a>
        </nav>

        <Link to="/" className="resizer-home-button">
          Back to Home
        </Link>
      </header>

      <main className="resizer-main">
        {/* BREADCRUMB */}
        <div className="resizer-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Image Tools</span>
          <span>/</span>
          <strong>Image Resizer</strong>
        </div>

        {/* HERO */}
        <section className="resizer-hero">
          <div className="resizer-eyebrow">
            <span></span>
            IMAGE RESIZING TOOL
          </div>

          <h1>
            Resize Images <span>Perfectly.</span>
          </h1>

          <p>
            Change image dimensions in seconds. Set custom sizes,
            maintain proportions and download your resized image
            in your preferred format.
          </p>

          <div className="resizer-benefits">
            <span>✓ Custom dimensions</span>
            <span>✓ Aspect ratio control</span>
            <span>✓ Free browser processing</span>
          </div>
        </section>

        {/* WORKSPACE */}
        <section className="resizer-workspace">
          <div className="resizer-workspace-heading">
            <div>
              <span className="resizer-label">IMAGE WORKSPACE</span>
              <h2>Resize your image</h2>
              <p>Upload an image and choose your desired dimensions.</p>
            </div>

            <div className="resizer-format-badge">
              <span>JPG</span>
              <b>·</b>
              <span>PNG</span>
              <b>·</b>
              <span>WEBP</span>
            </div>
          </div>

          {!file ? (
            <div
              className="resizer-upload"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                selectFile(event.dataTransfer.files?.[0]);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
            >
              <div className="resizer-upload-icon">
                <Upload size={29} />
              </div>

              <h3>Drop your image here</h3>
              <p>or select an image from your device</p>

              <span className="resizer-browse-button">
                Browse Image
              </span>

              <small>
                JPG, PNG and WebP · Maximum file size 25 MB
              </small>
            </div>
          ) : (
            <>
              {/* SELECTED FILE */}
              <div className="resizer-file">
                <div className="resizer-file-preview">
                  <img src={preview} alt="Original image preview" />
                </div>

                <div className="resizer-file-details">
                  <strong>{file.name}</strong>
                  <span>{formatBytes(file.size)}</span>
                  <span>
                    Original dimensions: {originalWidth} × {originalHeight} px
                  </span>
                </div>

                <button
                  type="button"
                  className="resizer-remove"
                  onClick={removeFile}
                  disabled={loading}
                >
                  <X size={15} />
                  Remove
                </button>
              </div>

              {/* DIMENSIONS */}
              <div className="resizer-settings">
                <div className="resizer-section-heading">
                  <div>
                    <span className="resizer-label">DIMENSIONS</span>
                    <h3>Set your image size</h3>
                  </div>

                  <button
                    type="button"
                    className="resizer-reset"
                    onClick={() => applyPreset(1)}
                  >
                    <RefreshCw size={14} />
                    Original size
                  </button>
                </div>

                <div className="resizer-dimensions">
                  <label>
                    Width (px)
                    <input
                      type="number"
                      min="1"
                      max="12000"
                      value={width}
                      onChange={(event) => changeWidth(event.target.value)}
                    />
                  </label>

                  <button
                    type="button"
                    className={`resizer-ratio ${
                      keepRatio ? "active" : ""
                    }`}
                    onClick={() => setKeepRatio(!keepRatio)}
                    title={
                      keepRatio ? "Unlock aspect ratio" : "Lock aspect ratio"
                    }
                    aria-label={
                      keepRatio ? "Unlock aspect ratio" : "Lock aspect ratio"
                    }
                  >
                    {keepRatio ? <Lock size={18} /> : <Unlock size={18} />}
                  </button>

                  <label>
                    Height (px)
                    <input
                      type="number"
                      min="1"
                      max="12000"
                      value={height}
                      onChange={(event) => changeHeight(event.target.value)}
                    />
                  </label>
                </div>

                <p className="resizer-ratio-note">
                  {keepRatio
                    ? "Aspect ratio locked — changing one dimension adjusts the other."
                    : "Aspect ratio unlocked — width and height can be changed independently."}
                </p>

                <div className="resizer-presets">
                  <span>Quick resize:</span>

                  {presets.map((preset) => (
                    <button
                      type="button"
                      key={preset.label}
                      onClick={() => applyPreset(preset.value)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* OUTPUT SETTINGS */}
                <div className="resizer-output">
                  <div className="resizer-section-heading">
                    <div>
                      <span className="resizer-label">OUTPUT SETTINGS</span>
                      <h3>Choose output format</h3>
                    </div>
                  </div>

                  <div className="resizer-format-label">
                    <span>Image format</span>

                    <div
                      className="resizer-format-dropdown"
                      ref={formatDropdownRef}
                    >
                      <button
                        type="button"
                        className={`resizer-format-trigger ${
                          formatMenuOpen ? "open" : ""
                        }`}
                        onClick={() =>
                          setFormatMenuOpen(!formatMenuOpen)
                        }
                        aria-expanded={formatMenuOpen}
                        aria-haspopup="listbox"
                      >
                        <span>{selectedFormat.label}</span>
                        <ChevronDown
                          size={17}
                          className={
                            formatMenuOpen ? "rotated" : ""
                          }
                        />
                      </button>

                      {formatMenuOpen && (
                        <div
                          className="resizer-format-menu"
                          role="listbox"
                          aria-label="Choose image format"
                        >
                          {FORMATS.map((option) => (
                            <button
                              type="button"
                              role="option"
                              aria-selected={format === option.value}
                              key={option.value}
                              className={`resizer-format-option ${
                                format === option.value ? "selected" : ""
                              }`}
                              onClick={() => {
                                setFormat(option.value);
                                clearResult();
                                setError("");
                                setFormatMenuOpen(false);
                              }}
                            >
                              <span className="resizer-option-text">
                                <strong>{option.label}</strong>
                                <small>{option.description}</small>
                              </span>

                              {format === option.value && (
                                <CheckCircle2 size={18} />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {format !== "image/png" && (
                    <div className="resizer-quality">
                      <div className="resizer-quality-heading">
                        <label htmlFor="resize-quality">
                          Image quality
                        </label>
                        <strong>{quality}%</strong>
                      </div>

                      <input
                        id="resize-quality"
                        type="range"
                        min="10"
                        max="100"
                        value={quality}
                        onChange={(event) => {
                          setQuality(Number(event.target.value));
                          clearResult();
                        }}
                      />

                      <div className="resizer-quality-scale">
                        <span>Smaller file</span>
                        <span>Higher quality</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* RESIZE BUTTON */}
              <button
                type="button"
                className="resizer-convert-button"
                onClick={resizeImage}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="resizer-spinner"></span>
                    Resizing image...
                  </>
                ) : (
                  "Resize Image"
                )}
              </button>
            </>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={(event) => selectFile(event.target.files?.[0])}
          />

          {error && (
            <p className="resizer-error" role="alert">
              {error}
            </p>
          )}

          {/* RESULT */}
          {result && (
            <div className="resizer-result">
              <div className="resizer-success">
                <CheckCircle2 size={22} />
                <div>
                  <strong>
                    Your image has been resized successfully!
                  </strong>
                  <p>
                    {result.width} × {result.height} px ·{" "}
                    {formatBytes(result.blob.size)}
                  </p>
                </div>
              </div>

              <div className="resizer-result-preview">
                <img src={result.url} alt="Resized image preview" />
              </div>

              <button
                type="button"
                className="resizer-convert-button"
                onClick={downloadResult}
              >
                <Download size={18} />
                Download Resized Image
              </button>
            </div>
          )}
        </section>

        {/* PRIVACY */}
        <div className="resizer-privacy">
          <ShieldCheck size={18} />
          <span>
            Your images are processed directly in your browser.
            They are not uploaded to FileConquer's servers.
          </span>
        </div>

        {/* HOW IT WORKS */}
        <section className="resizer-info" id="how-it-works">
          <h2>How to resize an image</h2>

          <div className="resizer-info-grid">
            <article>
              <span>01</span>
              <h3>Upload your image</h3>
              <p>
                Select a JPG, PNG or WebP image from your device.
              </p>
            </article>

            <article>
              <span>02</span>
              <h3>Set dimensions</h3>
              <p>
                Enter your preferred width and height, or use a quick preset.
              </p>
            </article>

            <article>
              <span>03</span>
              <h3>Download the result</h3>
              <p>
                Resize your image and download it in your chosen format.
              </p>
            </article>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="resizer-footer">
        <Link to="/" className="resizer-brand">
          <img src={FileConquerLogo} alt="FileConquer logo" />
          <span>
            File<span>Conquer</span>
          </span>
        </Link>

        <p>Your files. Every format. One platform.</p>
        <span>© {new Date().getFullYear()} FileConquer</span>
      </footer>
    </div>
  );
}

export default ImageResizer;
