
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./Home";
import JPGtoPNG from "./JPGtoPNG";
import PNGtoJPG from "./PNGtoJPG";
import UploadTest from "./UploadTest";
import ImageCompressTest from "./ImageCompressTest";
import ImageResizer from "./ImageResizer";
import ImageToWebP from "./ImageToWebP";
import ImageCropper from "./ImageCropper";
import ImageToPDF from "./ImageToPDF";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Image converters */}
        <Route path="/tools/jpg-to-png" element={<JPGtoPNG />} />
        <Route path="/tools/png-to-jpg" element={<PNGtoJPG />} />

        {/* Image tools */}
        <Route
          path="/tools/image-compressor"
          element={<ImageCompressTest />}
        />
        <Route
          path="/image-compress-test"
          element={<ImageCompressTest />}
        />
        <Route
          path="/tools/image-resizer"
          element={<ImageResizer />}
        />
        <Route
          path="/tools/image-to-webp"
          element={<ImageToWebP />}
        />
        <Route
          path="/tools/image-cropper"
          element={<ImageCropper />}
        />
        <Route
  path="/tools/image-to-pdf"
  element={<ImageToPDF />}
/>

        {/* Upload test */}
        <Route path="/upload-test" element={<UploadTest />} />

        {/* Fallback */}
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
