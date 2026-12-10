
import { useState } from "react";

function UploadTest() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setMessage("Uploading file...");

      const response = await fetch(
        "http://localhost:8080/api/files/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(result || "Upload failed.");
      }

      setMessage(result);
    } catch (error) {
      setMessage("Upload failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>FileConquer - Upload Test</h1>

      <p>Select a file to test our backend upload API.</p>

      <input
        type="file"
        onChange={(e) => {
          setFile(e.target.files[0] || null);
          setMessage("");
        }}
      />

      {file && <p>Selected file: {file.name}</p>}

      <button
        disabled={!file || loading}
        onClick={handleUpload}
      >
        {loading ? "Uploading..." : "Upload File"}
      </button>

      <p>{message}</p>
    </div>
  );
}

export default UploadTest;
