
import { useMemo, useRef, useState } from "react";
import logo from "./assets/fileconquer-logo.png";
import "./App.css";
import { useNavigate } from "react-router-dom";
import {
  Image,
  FileImage,
  FileText,
  FileSpreadsheet,
  FileArchive,
  FileSearch,
  FilePlus,
  Scissors,
  Minimize2,
  Maximize2,
  Crop,
  ImageIcon,
  RotateCw,
  Files,
  FileOutput,
  FileInput,
} from "lucide-react";

const tools = [
  // IMAGE TOOLS
  { name: "JPG to PNG", category: "Image", description: "Convert JPG images into PNG format.", icon: <FileImage />, path: "/tools/jpg-to-png" },
  { name: "PNG to JPG", category: "Image", description: "Convert PNG images into JPG format.", icon: <Image />, path: "/tools/png-to-jpg" },
  
  {
  name: "Image Compressor",
  category: "Image",
  description: "Reduce image file size while maintaining quality.",
  icon: <Minimize2 />,
  path: "/tools/image-compressor"
},
{
  name: "Image to WebP",
  category: "Image",
  description: "Convert images into modern WebP format.",
  icon: <ImageIcon />,
  path: "/tools/image-to-webp"
},
  {
  name: "Image Resizer",
  category: "Image",
  description: "Resize images to your preferred dimensions.",
  icon: <Maximize2 />,
  path: "/tools/image-resizer"
},
  {
  name: "Image Cropper",
  category: "Image",
  description: "Crop images to the perfect size.",
  icon: <Crop />,
  path: "/tools/image-cropper"
},
  {
  name: "Image to PDF",
  category: "Image",
  description: "Convert multiple images into one PDF document.",
  icon: <FileText />,
  path: "/tools/image-to-pdf",
},

  // PDF TOOLS
  { name: "Merge PDF", category: "PDF", description: "Combine multiple PDF files into one.", icon: <Files /> },
  { name: "Split PDF", category: "PDF", description: "Separate pages from a PDF document.", icon: <Scissors /> },
  { name: "Compress PDF", category: "PDF", description: "Reduce PDF file size.", icon: <Minimize2 /> },
  { name: "PDF to JPG/PNG", category: "PDF", description: "Convert PDF pages into images.", icon: <FileImage /> },
  { name: "JPG/PNG to PDF", category: "PDF", description: "Create PDF documents from images.", icon: <FilePlus /> },
  { name: "Rotate PDF", category: "PDF", description: "Rotate PDF pages in any direction.", icon: <RotateCw /> },
  { name: "Reorder PDF Pages", category: "PDF", description: "Arrange PDF pages in your preferred order.", icon: <Files /> },

  // DOCUMENT TOOLS
  { name: "Word to PDF", category: "Documents", description: "Convert Word documents into PDF files.", icon: <FileText /> },
  { name: "PDF to Word", category: "Documents", description: "Convert PDF files into editable Word documents.", icon: <FileOutput /> },
  { name: "Excel to CSV", category: "Documents", description: "Export spreadsheet data into CSV format.", icon: <FileSpreadsheet /> },
  { name: "CSV to Excel", category: "Documents", description: "Convert CSV data into Excel spreadsheets.", icon: <FileSpreadsheet /> },

  // UTILITY TOOLS
  { name: "ZIP File Creator", category: "Utilities", description: "Package multiple files into a ZIP archive.", icon: <FileArchive /> },
  { name: "ZIP Extractor", category: "Utilities", description: "Extract files from ZIP archives.", icon: <FileArchive /> },
  { name: "File Type Identifier", category: "Utilities", description: "Identify the actual format of a file.", icon: <FileSearch /> },
];

const categories = ["All Tools", "Image", "PDF", "Documents", "Utilities"];

function App() {
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState("All Tools");
  const [search, setSearch] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileInfo, setFileInfo] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const fileInput = useRef(null);

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const categoryMatch =
        activeCategory === "All Tools" || tool.category === activeCategory;

      const searchMatch =
        tool.name.toLowerCase().includes(search.toLowerCase()) ||
        tool.description.toLowerCase().includes(search.toLowerCase());

      return categoryMatch && searchMatch;
    });
  }, [activeCategory, search]);

 
const handleFile = (file) => {
  if (!file) return;

  const extension = file.name.split(".").pop().toLowerCase();

  const fileTypes = {
    jpg: "JPEG Image",
    jpeg: "JPEG Image",
    png: "PNG Image",
    webp: "WebP Image",
    pdf: "PDF Document",
    doc: "Word Document",
    docx: "Word Document",
    xls: "Excel Spreadsheet",
    xlsx: "Excel Spreadsheet",
    csv: "CSV Spreadsheet",
    zip: "ZIP Archive",
  };

  const type = fileTypes[extension] || "Unknown File Type";

  let suggestions = [];

  if (["jpg", "jpeg"].includes(extension)) {
    suggestions = [
      { name: "Convert to PNG", path: "/tools/jpg-to-png" },
    ];
  } else if (extension === "png") {
    suggestions = [
      { name: "Convert to JPG", path: "/tools/png-to-jpg" },
    ];
  }

  setSelectedFile(file);

  setFileInfo({
    name: file.name,
    type,
    size: (file.size / 1024).toFixed(1) + " KB",
    suggestions,
  });
};

const removeFile = () => {
  setSelectedFile(null);
  setFileInfo(null);

  if (fileInput.current) {
    fileInput.current.value = "";
  }
};


  const scrollToTools = () => {
    document.getElementById("tools")?.scrollIntoView({
      behavior: "smooth",
    });

    setMobileMenu(false);
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="nav-container">
          <a className="brand" href="#" aria-label="FileConquer home">
            <img src={logo} alt="FileConquer logo" />
            <span>
              File<span className="brand-accent">Conquer</span>
            </span>
          </a>

          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle navigation"
          >
            ☰
          </button>

          <nav className={mobileMenu ? "main-nav nav-open" : "main-nav"}>
            <a href="#tools" onClick={scrollToTools}>All Tools</a>
            <a href="#how-it-works" onClick={() => setMobileMenu(false)}>How it works</a>
            <a href="#features" onClick={() => setMobileMenu(false)}>Features</a>
            <a href="#pricing" onClick={() => setMobileMenu(false)}>Pricing</a>
          </nav>

          <div className="nav-actions">
            <button className="login-button">Log in</button>
            <button className="nav-cta" onClick={scrollToTools}>
              Get Started <span>↗</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-content">
            <div className="announcement">
              <span className="announcement-dot"></span>
              ONE PLATFORM. ENDLESS FILE POSSIBILITIES.
            </div>

            
            <h1>
              Conquer every file.
              <br />
              <span className="heading-blue">One task at a time.</span>
            </h1>


            
                          <p className="hero-description">
                            Convert, compress, transform and organise your files
                            with powerful, easy-to-use tools. Get every file task done
                            without the hassle.
                          </p>


            <div className="hero-buttons">
              <button className="primary-button" onClick={scrollToTools}>
                Explore All Tools <span>→</span>
              </button>

              <a className="secondary-button" href="#how-it-works">
                See how it works <span>↗</span>
              </a>
            </div>

            <div className="hero-trust">
              <span><b className="trust-check">✓</b> Easy to use</span>
              <span><b className="trust-check">✓</b> Multiple formats</span>
              <span><b className="trust-check">✓</b> Privacy-conscious</span>
            </div>
          </div>

          <div className="hero-visual">
            





            <div className="smart-file-card">
              <div className="smart-card-heading">
                <div>
                  <span className="upload-eyebrow">
                    QUICK FILE WORKSPACE
                  </span>
                  <h3>What would you like to do?</h3>
                  <p>Start with a file or find a tool.</p>
                </div>

                <span className="smart-heading-icon">✦</span>
              </div>
              <div className="conversion-preview">
  <div className="preview-heading">
    <span>SEE THE MAGIC</span>
    <span className="preview-live-dot"></span>
  </div>

  <div className="preview-files">
    <div className="preview-file jpg-preview">
      <div className="preview-file-icon">
  {selectedFile?.name.toLowerCase().endsWith(".png") ? "PNG" : "JPG"}
</div>
      <strong>{selectedFile?.name || "photo.jpg"}</strong>
      <span>Original image</span>
    </div>

    <div className="preview-transform">
      <span>→</span>
      <small>CONVERT</small>
    </div>

    <div className="preview-file png-preview">
      <div className="preview-file-icon">
  {selectedFile?.name.toLowerCase().endsWith(".png") ? "JPG" : "PNG"}
</div>
      <strong>
  {selectedFile
    ? selectedFile.name.replace(/\.[^/.]+$/, "") +
      (selectedFile.name.toLowerCase().endsWith(".png") ? ".jpg" : ".png")
    : "photo.png"}
</strong>
      <span>New format</span>
    </div>
  </div>

  <p className="preview-caption">
    From JPG to PNG. One simple step.
  </p>
</div>

              <div className="smart-search">
                <span>⌕</span>

                <input
                  type="search"
                  placeholder="Try 'convert JPG to PNG'..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") scrollToTools();
                  }}
                />

                <button type="button" onClick={scrollToTools}>
                  Search
                </button>
              </div>

              <div className="smart-suggestions">
                <span>POPULAR TASKS</span>

                <div>
                  <button
                    onClick={() => {
                      setSearch("JPG to PNG");
                      scrollToTools();
                    }}
                  >
                    JPG to PNG
                  </button>

                  <button
                    onClick={() => {
                      setSearch("Merge PDF");
                      scrollToTools();
                    }}
                  >
                    Merge PDF
                  </button>

                  <button
                    onClick={() => {
                      setSearch("Compress");
                      scrollToTools();
                    }}
                  >
                    Compress
                  </button>
                </div>
              </div>

              <div
                className="smart-upload-zone"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFile(e.dataTransfer.files[0]);
                }}
              >
                <input
                  ref={fileInput}
                  type="file"
                  hidden
                  onChange={(e) => handleFile(e.target.files[0])}
                />

                {selectedFile ? (
                  <>
                    <span className="smart-upload-icon">✓</span>

                    <strong className="smart-selected-name">
                      {selectedFile.name}
                    </strong>

                    <span>Your file has been selected.</span>

                    <button
                      type="button"
                      className="smart-browse-button"
                      onClick={removeFile}
                    >
                      Remove file ×
                    </button>
                  </>
                ) : (
                  <>
                    <span className="smart-upload-icon">↑</span>

                    <strong>Drop your file here</strong>

                    <span>or browse files from your device</span>

                    <button
                      type="button"
                      className="smart-browse-button"
                      onClick={() => fileInput.current?.click()}
                    >
                      Choose a file
                    </button>
                  </>
                )}

{fileInfo && (
  <div className="smart-file-result">
    <div className="smart-file-details">
      <div>
        <strong>{fileInfo.type}</strong>
        <span>{fileInfo.name} · {fileInfo.size}</span>
      </div>

      <button type="button" onClick={removeFile}>
        ×
      </button>
    </div>

    <strong className="smart-action-heading">
      Recommended actions
    </strong>

    {fileInfo.suggestions.length > 0 ? (
      fileInfo.suggestions.map((action) => (
        <button
          key={action.path}
          type="button"
          className="smart-action-button"
          onClick={() =>
  navigate(action.path, {
    state: { file: selectedFile },
  })
}
        >
          {action.name}
          <span>→</span>
        </button>
      ))
    ) : (
      <p className="smart-no-action">
        File identified! Suitable tools will appear here as they become available.
      </p>
    )}
  </div>
)}

              </div>

              

              <div className="smart-card-footer">
                <span>◇ Guest access</span>
                <span>◇ Simple file workflows</span>
              </div>
            </div>
          </div>
        </section>

        {/* <section className="stats-strip">
          <div><strong>20</strong><span>Essential tools in our MVP</span></div>
          <div><strong>4</strong><span>Major tool categories</span></div>
          <div><strong>1</strong><span>Unified file platform</span></div>
        </section> */}

        <section className="tools-section" id="tools">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">YOUR FILE TOOLKIT</span>
              <h2>
                Everything you need.<br />
                <span>All in one place.</span>
              </h2>
              <p>Discover simple, useful tools for your everyday file tasks.</p>
            </div>

            <div className="tool-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search tools..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="category-tabs">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  activeCategory === category
                    ? "category-tab active"
                    : "category-tab"
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
                {category === "All Tools" && <span>{tools.length}</span>}
              </button>
            ))}
          </div>

          <div className="tools-grid">
           
{filteredTools.map((tool, index) => (
  <article className="tool-card" key={tool.name}>
    <div className={`tool-icon tool-icon-${index % 4}`}>
      {tool.icon}
    </div>

    <span className="tool-category">{tool.category}</span>

    <span className={`tool-status ${tool.path ? "available" : "coming-soon"}`}>
      {tool.path ? "Available" : "Coming Soon"}
    </span>

    <h3>{tool.name}</h3>
    <p>{tool.description}</p>

    {tool.path && (
  <button
    className="tool-link"
    onClick={() => {
  navigate(tool.path);
  window.scrollTo({ top: 0, behavior: "smooth" });
}}
  >
    Open tool <span>→</span>
  </button>
)}
  </article>
))}

          </div>

          {filteredTools.length === 0 && (
            <div className="empty-state">
              <span>⌕</span>
              <h3>No tools found</h3>
              <p>Try another search term or category.</p>

              <button
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All Tools");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section className="features-section" id="features">
          <div className="features-heading">
            <span className="section-eyebrow">BUILT FOR BETTER WORKFLOWS</span>
            <h2>
              More than conversion.<br />
              <span>A better way to work with files.</span>
            </h2>
          </div>

          <div className="features-grid">
            <article className="feature-card">
              <span className="feature-icon feature-red">⚡</span>
              <h3>Simple workflows</h3>
              <p>Find the right tool and complete everyday file tasks without unnecessary complexity.</p>
            </article>

            <article className="feature-card">
              <span className="feature-icon feature-blue">◇</span>
              <h3>One unified platform</h3>
              <p>Access image, PDF, document and file utility tools in one organised place.</p>
            </article>

            <article className="feature-card">
              <span className="feature-icon feature-yellow">♧</span>
              <h3>Privacy-conscious</h3>
              <p>We are designing file handling around clear retention and privacy practices.</p>
            </article>
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="how-content">
            <span className="section-eyebrow">A SIMPLE PROCESS</span>

            <h2>
              Get things done<br />
              <span>in three simple steps.</span>
            </h2>

            <div className="steps-list">
              <div className="step-item">
                <span>01</span>
                <div>
                  <h3>Choose your tool</h3>
                  <p>Find the file operation you need.</p>
                </div>
              </div>

              <div className="step-item">
                <span>02</span>
                <div>
                  <h3>Add your file</h3>
                  <p>Select the file from your device.</p>
                </div>
              </div>

              <div className="step-item">
                <span>03</span>
                <div>
                  <h3>Process and download</h3>
                  <p>Get your finished file when processing is available.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="how-art">
            <div className="how-art-circle circle-red"></div>
            <div className="how-art-circle circle-yellow"></div>
            <div className="how-art-circle circle-blue"></div>
            <div className="how-art-center">
              <img src={logo} alt="" />
            </div>
          </div>
        </section>

        <section className="pricing-section" id="pricing">
          <span className="section-eyebrow">SIMPLE PLANS</span>

          <h2>
            Start free. <span>Upgrade when you're ready.</span>
          </h2>

          <p className="pricing-intro">
            Choose the experience that works for you.
          </p>

          <div className="pricing-grid">
            <article className="price-card">
              <span className="plan-label">FREE</span>
              <h3>Free</h3>
              <p>For everyday file tasks.</p>
              <div className="price">₹0 <small>/ forever</small></div>

              <ul>
                <li>✓ Access to basic tools</li>
                <li>✓ Standard processing limits</li>
                <li>✓ Guest access to supported tools</li>
                <li>✓ Advertisements may be shown</li>
              </ul>

              <button
                className="price-button secondary-price"
                onClick={scrollToTools}
              >
                Explore free tools
              </button>
            </article>

            <article className="price-card pro-card">
              <span className="popular-label">INTRODUCTORY OFFER</span>
              <span className="plan-label">FILECONQUER PRO</span>
              <h3>Pro</h3>
              <p>For people who work with files regularly.</p>
              <div className="price">₹99 <small>/ month</small></div>
              <div className="yearly-price">
                Yearly plan proposed at ₹594/year
              </div>

              <ul>
                <li>✓ Higher processing limits</li>
                <li>✓ Ad-free experience</li>
                <li>✓ File history and saved files</li>
                <li>✓ More workflow capabilities</li>
              </ul>

              <button
                className="price-button primary-price"
                onClick={() =>
                  alert("Pro membership will be available after payment integration.")
                }
              >
                Explore Pro
              </button>
            </article>
          </div>

          <p className="pricing-note">
            Pro prices are proposed launch prices. Features and limits will be finalised before launch.
          </p>
        </section>

        <section className="final-cta">
          <div>
            <span className="section-eyebrow">FILE WORK, SIMPLIFIED</span>
            <h2>
              Your files. Every format.<br />
              One platform.
            </h2>
            <p>Discover a better way to work with your files.</p>
          </div>

          <button className="primary-button" onClick={scrollToTools}>
            Explore FileConquer <span>→</span>
          </button>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <a className="brand" href="#">
            <img src={logo} alt="FileConquer logo" />
            <span>
              File<span className="brand-accent">Conquer</span>
            </span>
          </a>

          <p>Your files. Every format. One platform.</p>
        </div>

        <div className="footer-links">
          <a href="#tools">Tools</a>
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <p className="copyright">
          © {new Date().getFullYear()} FileConquer. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default App;
