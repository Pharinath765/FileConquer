
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { jsPDF } from "jspdf";
import {
  Upload,
  Download,
  X,
  FileText,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  Plus,
  ChevronDown,
} from "lucide-react";

import fileConquerLogo from "./assets/fileconquer-logo.png";
import "./ImageResizer.css";
import "./ImageToPDF.css";

function ImageToPDF() {
  const [images, setImages] = useState([]);
  const [pageSize, setPageSize] = useState("a4");
  const [orientation, setOrientation] = useState("portrait");
  const [margin, setMargin] = useState(10);
  const [pdfUrl, setPdfUrl] = useState("");
  const [pdfSize, setPdfSize] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);
  const imageUrlsRef = useRef(new Set());

  // Release all remaining image preview URLs when the component closes.
  useEffect(() => {
    return () => {
      imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      imageUrlsRef.current.clear();
    };
  }, []);

  // Release the previous PDF URL when a new PDF is generated or the page closes.
  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  const formatBytes = (bytes) => {
    if (!bytes) return "0 KB";

    const kb = bytes / 1024;

    if (kb >= 1024) {
      return `${(kb / 1024).toFixed(2)} MB`;
    }

    return `${kb.toFixed(1)} KB`;
  };

  const handleFiles = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    const validFiles = selectedFiles.filter((file) => {
      const validType = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ].includes(file.type);

      return validType && file.size <= 25 * 1024 * 1024;
    });

    if (validFiles.length !== selectedFiles.length) {
      setError(
        "Some files were skipped. Upload JPG, PNG or WebP images up to 25 MB each."
      );
    } else {
      setError("");
    }

    const newImages = validFiles.map((file) => {
      const url = URL.createObjectURL(file);
      imageUrlsRef.current.add(url);

      return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        name: file.name,
        url,
        size: file.size,
      };
    });

    setImages((previous) => [...previous, ...newImages]);

    setPdfUrl("");
    setPdfSize(0);

    // Allows selecting the same file again.
    event.target.value = "";
  };

function CustomSelect({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="image-pdf-setting">
      <label>{label}</label>

      <div className="image-pdf-custom-select">
        <button
          type="button"
          className={`image-pdf-select-trigger ${open ? "active" : ""}`}
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          <span>{value}</span>
          <ChevronDown
            size={18}
            className={open ? "rotated" : ""}
          />
        </button>

        {open && (
          <>
            <div
              className="image-pdf-select-overlay"
              onClick={() => setOpen(false)}
            />

            <div className="image-pdf-select-menu">
              {options.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  className={
                    value === option.label
                      ? "selected"
                      : ""
                  }
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                >
                  {option.label}

                  {value === option.label && (
                    <CheckCircle2 size={16} />
                  )}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}


  const removeImage = (id) => {
    const removed = images.find((item) => item.id === id);

    if (removed) {
      URL.revokeObjectURL(removed.url);
      imageUrlsRef.current.delete(removed.url);
    }

    setImages((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setPdfUrl("");
    setPdfSize(0);
    setError("");
  };

  const clearAll = () => {
    images.forEach((item) => {
      URL.revokeObjectURL(item.url);
    });

    imageUrlsRef.current.clear();

    setImages([]);
    setPdfUrl("");
    setPdfSize(0);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const moveImage = (index, direction) => {
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= images.length) return;

    setImages((previous) => {
      const updated = [...previous];

      [updated[index], updated[newIndex]] = [
        updated[newIndex],
        updated[index],
      ];

      return updated;
    });

    setPdfUrl("");
    setPdfSize(0);
  };

  const loadImage = (url) => {
    return new Promise((resolve, reject) => {
      const image = new Image();

      image.onload = () => resolve(image);
      image.onerror = () =>
        reject(new Error("Unable to read one of the selected images."));

      image.src = url;
    });
  };

  const generatePDF = async () => {
    if (images.length === 0) {
      setError("Please upload at least one image.");
      return;
    }

    setLoading(true);
    setError("");
    setPdfUrl("");
    setPdfSize(0);

    try {
      const pdf = new jsPDF({
        orientation,
        unit: "mm",
        format: pageSize,
        compress: true,
      });

      for (let index = 0; index < images.length; index++) {
        const item = images[index];
        const loadedImage = await loadImage(item.url);

        if (index > 0) {
          pdf.addPage(pageSize, orientation);
        }

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const availableWidth = pageWidth - margin * 2;
        const availableHeight = pageHeight - margin * 2;

        if (availableWidth <= 0 || availableHeight <= 0) {
          throw new Error("The selected margin is too large for this page.");
        }

        const imageWidth = loadedImage.naturalWidth;
        const imageHeight = loadedImage.naturalHeight;

        const scale = Math.min(
          availableWidth / imageWidth,
          availableHeight / imageHeight
        );

        const finalWidth = imageWidth * scale;
        const finalHeight = imageHeight * scale;

        const x = (pageWidth - finalWidth) / 2;
        const y = (pageHeight - finalHeight) / 2;

        // Use a canvas to normalize image formats before embedding.
        const canvas = document.createElement("canvas");
        canvas.width = imageWidth;
        canvas.height = imageHeight;

        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Your browser could not process an image.");
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, imageWidth, imageHeight);
        context.drawImage(loadedImage, 0, 0);

        const imageData = canvas.toDataURL("image/jpeg", 0.92);

        pdf.addImage(
          imageData,
          "JPEG",
          x,
          y,
          finalWidth,
          finalHeight,
          undefined,
          "FAST"
        );

        canvas.width = 0;
        canvas.height = 0;
      }

      const pdfBlob = pdf.output("blob");
      const newPdfUrl = URL.createObjectURL(pdfBlob);

      setPdfUrl(newPdfUrl);
      setPdfSize(pdfBlob.size);
    } catch (err) {
      console.error("Image to PDF error:", err);
      setError(
        err.message || "Something went wrong while creating your PDF."
      );
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    if (!pdfUrl) return;

    const link = document.createElement("a");
    link.href = pdfUrl;
    link.download = "fileconquer-images.pdf";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="resizer-page image-pdf-page">
       <header className="resizer-header">
              <Link to="/" className="resizer-brand">
                <img src={fileConquerLogo} alt="FileConquer logo" />
                <span>
                  File<span>Conquer</span>
                </span>
              </Link>
      
              <nav className="resizer-nav">
                <Link to="/">Home</Link>
                <a href="#cropper-how-it-works">How it works</a>
              </nav>
      
              <Link to="/" className="resizer-home-button">
                Back to Home
              </Link>
            </header>

      <main className="image-pdf-main">
        <section className="image-pdf-heading">
          <div className="image-pdf-icon">
            <FileText size={30} />
          </div>

          <span className="image-pdf-eyebrow">
            FILECONQUER IMAGE TO PDF
          </span>

          <h1>Convert Images to PDF</h1>

          <p>
            Combine your images into one PDF document.
            Arrange pages and customize your PDF before downloading.
          </p>
        </section>

        <section className="image-pdf-workspace">
          <div className="image-pdf-upload-section">
            <div className="image-pdf-section-heading">
              <div>
                <h2>Your Images</h2>
                <p>Upload and arrange the images in your PDF.</p>
              </div>

              {images.length > 0 && (
                <button
                  type="button"
                  className="image-pdf-clear"
                  onClick={clearAll}
                >
                  <Trash2 size={16} />
                  Clear all
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              hidden
              onChange={handleFiles}
            />

            {images.length === 0 ? (
              <div
                className="image-pdf-dropzone"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();

                  const files = Array.from(
                    event.dataTransfer.files || []
                  );

                  handleFiles({
                    target: {
                      files,
                      value: "",
                    },
                  });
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
                <div className="image-pdf-upload-icon">
                  <Upload size={30} />
                </div>

                <h3>Drop your images here</h3>

                <p>or click to browse your device</p>

                <span>JPG, PNG, WebP · Maximum 25 MB per image</span>
              </div>
            ) : (
              <>
                <div className="image-pdf-image-list">
                  {images.map((item, index) => (
                    <div
                      className="image-pdf-image-item"
                      key={item.id}
                    >
                      <div className="image-pdf-thumbnail">
                        <img src={item.url} alt={item.name} />
                      </div>

                      <div className="image-pdf-image-info">
                        <strong title={item.name}>
                          {item.name}
                        </strong>

                        <span>
                          Page {index + 1} · {formatBytes(item.size)}
                        </span>
                      </div>

                      <div className="image-pdf-image-actions">
                        <button
                          type="button"
                          title="Move up"
                          disabled={index === 0}
                          onClick={() => moveImage(index, -1)}
                        >
                          <ArrowUp size={16} />
                        </button>

                        <button
                          type="button"
                          title="Move down"
                          disabled={index === images.length - 1}
                          onClick={() => moveImage(index, 1)}
                        >
                          <ArrowDown size={16} />
                        </button>

                        <button
                          type="button"
                          title="Remove image"
                          onClick={() => removeImage(item.id)}
                        >
                          <X size={17} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  className="image-pdf-add-more"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Plus size={18} />
                  Add more images
                </button>
              </>
            )}
          </div>

          <div className="image-pdf-settings">
            <div className="image-pdf-section-heading">
              <div>
                <h2>PDF Settings</h2>
                <p>Customize your document layout.</p>
              </div>
            </div>

            
<div className="image-pdf-setting-grid">
  <CustomSelect
    label="Page Size"
    value={
      {
        a4: "A4",
        letter: "Letter",
        legal: "Legal",
        a3: "A3",
      }[pageSize]
    }
    options={[
      { label: "A4", value: "a4" },
      { label: "Letter", value: "letter" },
      { label: "Legal", value: "legal" },
      { label: "A3", value: "a3" },
    ]}
    onChange={(value) => {
      setPageSize(value);
      setPdfUrl("");
    }}
  />

  <CustomSelect
    label="Orientation"
    value={
      orientation === "portrait"
        ? "Portrait"
        : "Landscape"
    }
    options={[
      { label: "Portrait", value: "portrait" },
      { label: "Landscape", value: "landscape" },
    ]}
    onChange={(value) => {
      setOrientation(value);
      setPdfUrl("");
    }}
  />

  <CustomSelect
    label="Page Margin"
    value={`${margin} mm`}
    options={[
      { label: "No Margin", value: 0 },
      { label: "5 mm", value: 5 },
      { label: "10 mm", value: 10 },
      { label: "20 mm", value: 20 },
    ]}
    onChange={(value) => {
      setMargin(value);
      setPdfUrl("");
    }}
  />
</div>


            <div className="image-pdf-summary">
              <div>
                <ImageIcon size={19} />
                <span>Images selected</span>
                <strong>{images.length}</strong>
              </div>

              <div>
                <FileText size={19} />
                <span>PDF pages</span>
                <strong>{images.length}</strong>
              </div>
            </div>

            {error && (
              <div className="image-pdf-error">
                {error}
              </div>
            )}

            <button
              type="button"
              className="image-pdf-generate"
              onClick={generatePDF}
              disabled={images.length === 0 || loading}
            >
              {loading ? (
                <>Creating PDF...</>
              ) : (
                <>
                  <FileText size={19} />
                  Create PDF
                </>
              )}
            </button>

            {pdfUrl && (
              <div className="image-pdf-result">
                <div className="image-pdf-success">
                  <CheckCircle2 size={22} />

                  <div>
                    <strong>PDF created successfully!</strong>
                    <span>
                      {images.length} pages · {formatBytes(pdfSize)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="image-pdf-download"
                  onClick={downloadPDF}
                >
                  <Download size={19} />
                  Download PDF
                </button>
              </div>
            )}
          </div>
        </section>

        <div className="image-pdf-privacy">
          <ShieldCheck size={18} />
          Your images are processed locally in your browser.
          They are not uploaded to our server.
        </div>
      </main>

      <footer className="resizer-footer">
        
        <p>© {new Date().getFullYear()} FileConquer. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default ImageToPDF;
