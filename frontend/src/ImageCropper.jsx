
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Cropper from "react-easy-crop";

import {
  Upload,
  Download,
  X,
  Crop,
  Image as ImageIcon,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

import fileConquerLogo from "./assets/fileconquer-logo.png";
import "./ImageCropper.css";

const aspectOptions = [
  { label: "Original", value: null },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "16:9", value: 16 / 9 },
];

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new window.Image();

    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unable to load this image."));

    image.src = url;
  });
}

async function createCroppedImage(imageUrl, pixels, format) {
  const image = await loadImage(imageUrl);
  const canvas = document.createElement("canvas");

  canvas.width = Math.round(pixels.width);
  canvas.height = Math.round(pixels.height);

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Your browser could not process this image.");
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  // JPEG does not support transparency, so use a white background.
  if (format === "image/jpeg") {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }

  context.drawImage(
    image,
    pixels.x,
    pixels.y,
    pixels.width,
    pixels.height,
    0,
    0,
    canvas.width,
    canvas.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Could not create the cropped image."));
        }
      },
      format,
      0.95
    );
  });
}

function ImageCropper() {
  const [image, setImage] = useState(null);
  const [fileName, setFileName] = useState("");
  const [originalAspect, setOriginalAspect] = useState(4 / 3);

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState(null);

  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const [format, setFormat] = useState("image/png");
  const [resultUrl, setResultUrl] = useState(null);
  const [resultSize, setResultSize] = useState(0);

  const [isCropping, setIsCropping] = useState(false);
  const [error, setError] = useState("");

  // Release temporary image URLs when they are replaced or the page closes.
  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image);
    };
  }, [image]);

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const handleFile = async (selectedFile) => {
    if (!selectedFile) return;

    setError("");

    const supportedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!supportedTypes.includes(selectedFile.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      return;
    }

    if (selectedFile.size > 25 * 1024 * 1024) {
      setError("Please select an image smaller than 25 MB.");
      return;
    }

    try {
      const imageUrl = URL.createObjectURL(selectedFile);
      const loadedImage = await loadImage(imageUrl);

      if (!loadedImage.naturalWidth || !loadedImage.naturalHeight) {
        URL.revokeObjectURL(imageUrl);
        throw new Error("This image has invalid dimensions.");
      }

      setImage(imageUrl);
      setFileName(selectedFile.name);

      setOriginalAspect(
        loadedImage.naturalWidth / loadedImage.naturalHeight
      );

      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setAspect(null);

      setCroppedAreaPixels(null);
      setResultUrl(null);
      setResultSize(0);
    } catch (err) {
      setError(err.message || "Unable to open this image.");
    }
  };

  const handleCropComplete = (_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  };

  const handleCrop = async () => {
    if (!image || !croppedAreaPixels) {
      setError("Please select an image before cropping.");
      return;
    }

    try {
      setIsCropping(true);
      setError("");

      const blob = await createCroppedImage(
        image,
        croppedAreaPixels,
        format
      );

      const newResultUrl = URL.createObjectURL(blob);

      setResultUrl(newResultUrl);
      setResultSize(blob.size);
    } catch (err) {
      setError(err.message || "Something went wrong while cropping.");
    } finally {
      setIsCropping(false);
    }
  };

  const handleDownload = () => {
    if (!resultUrl) return;

    const extension = format === "image/jpeg" ? "jpg" : "png";
    const baseName = fileName.replace(/\.[^/.]+$/, "") || "image";

    const link = document.createElement("a");

    link.href = resultUrl;
    link.download = `${baseName}-cropped.${extension}`;

    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const removeImage = () => {
    setImage(null);
    setFileName("");
    setCroppedAreaPixels(null);
    setResultUrl(null);
    setResultSize(0);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setAspect(null);
    setError("");
  };

  return (
    <div className="cropper-page">

      {/* FILECONQUER HEADER */}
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

      {/* MAIN CONTENT */}
      <main className="cropper-main">

        <section className="cropper-heading">
          <div className="cropper-icon">
            <Crop size={25} />
          </div>

          <span className="cropper-eyebrow">IMAGE TOOL</span>

          <h1>Image Cropper</h1>

          <p>
            Crop your images precisely. Adjust the selection,
            choose your preferred aspect ratio and download
            your cropped image.
          </p>
        </section>

        {!image ? (
          <section className="cropper-upload-card">
            <label className="cropper-upload-area">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  handleFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />

              <div className="cropper-upload-icon">
                <Upload size={30} />
              </div>

              <h2>Upload an image to crop</h2>

              <p>
                Select a JPG, PNG or WebP image from your device.
              </p>

              <span className="cropper-upload-button">
                <Upload size={17} />
                Select Image
              </span>

              <small>Maximum file size: 25 MB</small>
            </label>
          </section>
        ) : (
          <section className="cropper-workspace">

            <div className="cropper-workspace-top">
              <div className="cropper-file-details">
                <ImageIcon size={19} />
                <span title={fileName}>{fileName}</span>
              </div>

              <button
                type="button"
                className="cropper-remove-button"
                onClick={removeImage}
              >
                <X size={17} />
                Remove
              </button>
            </div>

            <div className="cropper-editor">

              {/* IMAGE EDITOR */}
              <div className="cropper-canvas">
                <Cropper
                  image={image}
                  crop={crop}
                  zoom={zoom}
                  aspect={aspect ?? originalAspect}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={handleCropComplete}
                  restrictPosition={false}
                  showGrid
                />
              </div>

              {/* CONTROLS */}
              <aside className="cropper-controls">

                <div className="cropper-control-group">
                  <h3>Aspect ratio</h3>

                  <div className="cropper-ratio-options">
                    {aspectOptions.map((option) => (
                      <button
                        type="button"
                        key={option.label}
                        className={
                          aspect === option.value ? "active" : ""
                        }
                        onClick={() => {
                          setAspect(option.value);
                          setCroppedAreaPixels(null);
                        }}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cropper-control-group">
                  <div className="cropper-control-heading">
                    <h3>Zoom</h3>
                    <span>{zoom.toFixed(1)}x</span>
                  </div>

                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.1"
                    value={zoom}
                    onChange={(event) =>
                      setZoom(Number(event.target.value))
                    }
                  />

                  <div className="cropper-zoom-labels">
                    <span>1x</span>
                    <span>3x</span>
                  </div>
                </div>

                <div className="cropper-control-group">
                  <h3>Output format</h3>

                  <div className="cropper-format-options">
                    <button
                      type="button"
                      className={format === "image/png" ? "active" : ""}
                      onClick={() => setFormat("image/png")}
                    >
                      PNG
                    </button>

                    <button
                      type="button"
                      className={format === "image/jpeg" ? "active" : ""}
                      onClick={() => setFormat("image/jpeg")}
                    >
                      JPG
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="cropper-action-button"
                  onClick={handleCrop}
                  disabled={isCropping || !croppedAreaPixels}
                >
                  <Crop size={18} />
                  {isCropping ? "Cropping..." : "Crop Image"}
                </button>

                {resultUrl && (
                  <button
                    type="button"
                    className="cropper-download-button"
                    onClick={handleDownload}
                  >
                    <Download size={18} />
                    Download Image
                  </button>
                )}
              </aside>
            </div>

            {/* RESULT */}
            {resultUrl && (
              <div className="cropper-result">
                <div className="cropper-result-heading">
                  <CheckCircle2 size={21} />

                  <div>
                    <h3>Your cropped image is ready!</h3>
                    <p>
                      Output size: {(resultSize / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>

                <img
                  src={resultUrl}
                  alt="Cropped image preview"
                />

                <button
                  type="button"
                  className="cropper-download-button"
                  onClick={handleDownload}
                >
                  <Download size={18} />
                  Download Cropped Image
                </button>
              </div>
            )}
          </section>
        )}

        {error && (
          <p className="cropper-error">
            {error}
          </p>
        )}

        <div className="cropper-privacy">
          <ShieldCheck size={18} />
          Your images are processed locally in your browser.
        </div>

        <section
          className="cropper-how-it-works"
          id="cropper-how-it-works"
        >
          <h2>How to crop an image</h2>

          <div className="cropper-steps">
            <div>
              <span>01</span>
              <h3>Upload</h3>
              <p>Select the image you want to crop.</p>
            </div>

            <div>
              <span>02</span>
              <h3>Adjust</h3>
              <p>Choose an aspect ratio and adjust the crop area.</p>
            </div>

            <div>
              <span>03</span>
              <h3>Download</h3>
              <p>Crop your image and download the result.</p>
            </div>
          </div>
        </section>

      </main>

      {/* FILECONQUER FOOTER */}
      <footer className="resizer-footer">
        <Link to="/" className="resizer-brand">
          <img src={fileConquerLogo} alt="FileConquer logo" />
          <span>
            File<span>Conquer</span>
          </span>
        </Link>

        <p>Your files. Every format. One platform.</p>

        <span>
          © {new Date().getFullYear()} FileConquer. All rights reserved.
        </span>
      </footer>

    </div>
  );
}

export default ImageCropper;
