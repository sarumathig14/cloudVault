
import { useEffect, useState } from "react";

import {
  Upload,
  FileText,
  Eye,
  RefreshCw,
  Cloud,
  CheckCircle,
  Clock,
  AlertCircle,
  Server,
  MapPin,
  Globe,
  X,
  ArrowDown,
  ArrowUp
} from "lucide-react";

import "./App.css";

const API = import.meta.env.VITE_API_URL;

function App() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  // Show success or error message
  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // Fetch files from AWS S3
  const fetchFiles = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/files`);

      if (!response.ok) {
        throw new Error("Unable to fetch files");
      }

      const data = await response.json();

      setFiles(Array.isArray(data) ? data : []);

    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // Load files when application starts
  useEffect(() => {
    fetchFiles();
  }, []);

  // Upload selected file
  const handleUpload = async () => {
    if (!selectedFile) {
      showMessage("Please select a file first", "error");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(
        `${API}/api/files/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Upload failed");
      }

      showMessage(
        "File uploaded successfully!",
        "success"
      );

      setSelectedFile(null);

      const input = document.getElementById("fileInput");

      if (input) {
        input.value = "";
      }

      await fetchFiles();

    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setUploading(false);
    }
  };

  // View file using temporary S3 URL
  const handleView = async (key) => {
    try {
      const response = await fetch(
        `${API}/api/files/view?key=${encodeURIComponent(key)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to view file");
      }

      window.open(
        result.url,
        "_blank",
        "noopener,noreferrer"
      );

    } catch (error) {
      showMessage(error.message, "error");
    }
  };

  // Replication status
  const getStatus = (status) => {
    const currentStatus = String(status || "").toUpperCase();

    if (currentStatus === "COMPLETED") {
      return (
        <span className="status completed">
          <CheckCircle size={16} />
          Replicated
        </span>
      );
    }

    if (currentStatus === "PENDING") {
      return (
        <span className="status pending">
          <Clock size={16} />
          Pending
        </span>
      );
    }

    if (currentStatus === "FAILED") {
      return (
        <span className="status failed">
          <AlertCircle size={16} />
          Failed
        </span>
      );
    }

    return (
      <span className="status unknown">
        <Clock size={16} />
        Checking
      </span>
    );
  };

  // Format file size
  const formatSize = (bytes) => {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="app">

      {/* HEADER */}

      <header className="header">

        <div className="brand">

          <div className="brand-logo">
            <Cloud size={38} />
          </div>

          <div>
            <h2>CloudVault</h2>
            <p>S3 Cross Region Replication</p>
          </div>

        </div>

        <div className="region">

          <span>
            <MapPin size={15} />
            Source: Mumbai
          </span>

          <span>
            <Globe size={15} />
            Destination: US East
          </span>

        </div>

      </header>


      <main className="container">

        {/* HERO SECTION */}

        <section className="hero">

          <div className="welcome">

            <div className="hero-text">

              <h1>
                My File <span>Storage</span>
              </h1>

              <p>
                Upload files and watch AWS automatically
                replicate them across regions.
              </p>

              <div className="hero-line"></div>

            </div>

          </div>


          {/* AWS REPLICATION ILLUSTRATION */}

          <div className="hero-illustration">

            <div className="small-cloud cloud-one"></div>
            <div className="small-cloud cloud-two"></div>

            <div className="server server-left">
              <Server size={43} />
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="aws-cloud">
              <Cloud size={105} />

              <div className="aws-text">
                aws
                <span>⌣</span>
              </div>
            </div>

            <div className="server server-right">
              <Server size={43} />
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="transfer transfer-right">
              <ArrowDown size={22} />
            </div>

            <div className="transfer transfer-left">
              <ArrowUp size={22} />
            </div>

          </div>


          {/* REFRESH BUTTON */}

          <button
            className="refresh"
            onClick={fetchFiles}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "spinning" : ""}
            />

            {loading ? "Refreshing..." : "Refresh"}
          </button>

        </section>


        {/* UPLOAD SECTION */}

        <section className="upload-card">

          <div className="upload-decoration decoration-left">
            <FileText size={55} />
          </div>

          <div className="upload-decoration decoration-right">
            <Cloud size={65} />
          </div>

          <div className="upload-content">

            <div className="upload-icon">
              <Upload size={35} />
            </div>

            <h2>Upload your file</h2>

            <p>
              Select a file to store it in Amazon S3 Mumbai.
            </p>

            <input
              id="fileInput"
              type="file"
              onChange={(e) =>
                setSelectedFile(e.target.files[0] || null)
              }
            />

            {selectedFile && (
              <p className="selected">
                <FileText size={15} />
                Selected: {selectedFile.name}
              </p>
            )}

            <button
              className="upload-button"
              onClick={handleUpload}
              disabled={uploading || !selectedFile}
            >
              <Upload size={18} />

              {uploading ? "Uploading..." : "Upload File"}
            </button>

          </div>

        </section>


        {/* MESSAGE */}

        {message && (

          <div className={`message ${messageType}`}>

            {messageType === "success" ? (
              <CheckCircle size={21} />
            ) : (
              <AlertCircle size={21} />
            )}

            <span>{message}</span>

            <button
              className="message-close"
              onClick={() => setMessage("")}
              aria-label="Close message"
            >
              <X size={19} />
            </button>

          </div>

        )}


        {/* STORED FILES */}

        <section className="files-section">

          <div className="section-heading">

            <div>
              <h2>Stored Files</h2>
              <p>{files.length} files in Mumbai</p>
            </div>

          </div>


          {loading ? (

            <div className="empty">
              <RefreshCw size={30} className="spinning" />
              <p>Loading files...</p>
            </div>

          ) : files.length === 0 ? (

            <div className="empty">
              <FileText size={40} />
              <p>No files uploaded yet.</p>
            </div>

          ) : (

            <div className="table-wrapper">

              <table>

                <thead>
                  <tr>
                    <th>File</th>
                    <th>Size</th>
                    <th>Replication</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {files.map((file) => (

                    <tr key={file.key}>

                      <td>
                        <div className="file-name">

                          <FileText size={21} />

                          <span>{file.key}</span>

                        </div>
                      </td>

                      <td>
                        {formatSize(file.size)}
                      </td>

                      <td>
                        {getStatus(file.replicationStatus)}
                      </td>

                      <td>
                        <button
                          className="view-button"
                          onClick={() => handleView(file.key)}
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>


        {/* FOOTER */}

        <footer>

          <div className="footer-line"></div>

          <div className="footer-content">
            <Cloud size={26} />

            <p>
              Powered by Amazon S3 Cross-Region Replication
            </p>
          </div>

          <div className="footer-line"></div>

        </footer>

      </main>

    </div>
  );
}

export default App;
