// import { useState, useEffect } from "react";
// import QRCode from "qrcode";
// import { QrCode, Download, Copy, Trash2, Link, ExternalLink, AlertTriangle, X } from "lucide-react";
// import { apiRequest } from '../lib/api';

// export default function QRCodeGenerator({ notify }) {
//     const [url, setUrl] = useState("");
//     const [qrImage, setQrImage] = useState("");
//     const [history, setHistory] = useState([]);
//     const [loadingHistory, setLoadingHistory] = useState(true);
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");
//     const [clearConfirmOpen, setClearConfirmOpen] = useState(false);

//     useEffect(() => {
//         fetchHistory();
//     }, []);

//     const fetchHistory = async () => {
//         try {
//             setLoadingHistory(true);

//             const response = await apiRequest("/qr-codes");

//             setHistory(response.data);
//         } catch (error) {
//             console.error("Failed to fetch QR history:", error);
//         } finally {
//             setLoadingHistory(false);
//         }
//     };

//     const deleteQR = async (id) => {
//         try {
//             await apiRequest(`/qr-codes/${id}`, {
//                 method: "DELETE",
//             });

//             setHistory((prev) =>
//                 prev.filter((item) => item._id !== id)
//             );
//         } catch (error) {
//             console.error("Failed to delete QR code:", error);
//         }
//     };

//     const clearHistory = async () => {
//         try {
//             await apiRequest("/qr-codes", {
//                 method: "DELETE",
//             });

//             setHistory([]);
//             setClearConfirmOpen(false);
//             notify?.("All generated QR codes deleted.");
//         } catch (error) {
//             console.error("Failed to clear history:", error);
//             notify?.(error.message, "error");
//         }
//     };

//     const generateQR = async (inputUrl = url, saveToHistory = true) => {
//         setError("");
//         setQrImage("");

//         let cleanUrl = inputUrl.trim();

//         if (!cleanUrl) {
//             setError("Please enter a URL.");
//             return;
//         }

//         // Automatically add https:// if missing
//         if (!/^https?:\/\//i.test(cleanUrl)) {
//             cleanUrl = `https://${cleanUrl}`;
//         }

//         try {
//             new URL(cleanUrl);
//         } catch {
//             setError("Please enter a valid URL.");
//             return;
//         }

//         setLoading(true);

//         try {
//             const image = await QRCode.toDataURL(cleanUrl, {
//                 width: 600,
//                 margin: 3,
//                 errorCorrectionLevel: "H",
//                 color: {
//                     dark: "#000000",
//                     light: "#FFFFFF",
//                 },
//             });

//             setQrImage(image);
//             setUrl("");

//             if (saveToHistory) {
//                 const response = await apiRequest("/qr-codes", {
//                     method: "POST",
//                     body: JSON.stringify({ url: cleanUrl }),
//                 });

//                 setHistory((prev) => [response.data, ...prev]);
//             }
//         } catch (err) {
//             setError("Unable to generate QR code. Please try again.");
//         } finally {
//             setLoading(false);
//         }
//     };

//     const downloadQR = (image = qrImage, filename = "qr-code.png") => {
//         if (!image) return;

//         const link = document.createElement("a");
//         link.href = image;
//         link.download = filename;
//         link.click();
//     };

//     const copyUrl = async (value = url) => {
//         try {
//             await navigator.clipboard.writeText(value);
//         } catch {
//             setError("Unable to copy URL.");
//         }
//     };

//     const regenerateQR = async (item) => {
//         setUrl(item.url);
//         await generateQR(item.url, false);
//     };

//     return (
//         <div className="page-content qr-page">
//             <div className="page-heading">
//                 <div>
//                     <div className="eyebrow">POCKETWISE WORKSPACE</div>
//                     <h1>QR Code Generator</h1>
//                     <p>Generate, preview, download, and manage QR codes for your URLs.</p>
//                 </div>
//             </div>

//             <div className="qr-generator-grid">
//                 <section className="panel qr-generator-panel">
//                     <div className="panel-heading">
//                         <div>
//                             <h2>Generate QR Code</h2>
//                             <p>Create a QR code from a website URL.</p>
//                         </div>
//                         <div className="stat-icon purple"><QrCode size={18} /></div>
//                     </div>

//                     <form onSubmit={(e) => {
//                         e.preventDefault();
//                         generateQR();
//                     }} className="qr-form">
//                         <label className="field">
//                             <span>Website URL</span>
//                             <div className="qr-input-wrap">
//                                 <Link size={17} />
//                                 <input
//                                     type="text"
//                                     value={url}
//                                     onChange={(e) => {
//                                         setUrl(e.target.value);
//                                         setError("");
//                                     }}
//                                     placeholder="https://example.com"
//                                 />
//                             </div>
//                             <small>HTTPS will be added automatically if missing.</small>
//                         </label>

//                         {error && <p className="inline-error"><AlertTriangle size={15} />{error}</p>}

//                         <button type="submit" disabled={loading} className="button primary qr-primary-button">
//                             <QrCode size={17} />
//                             {loading ? "Generating..." : "Generate QR Code"}
//                         </button>
//                     </form>
//                 </section>

//                 <section className="panel qr-preview-panel">
//                     <div className="panel-heading">
//                         <div>
//                             <h2>QR Code Preview</h2>
//                             <p>Preview and save the generated image.</p>
//                         </div>
//                     </div>

//                     {qrImage ? (
//                         <div className="qr-preview-content">
//                             <div className="qr-image-wrap">
//                                 <img src={qrImage} alt="Generated QR Code" />
//                             </div>
//                             <p className="qr-preview-url">{url}</p>
//                             <div className="qr-preview-actions">
//                                 <button onClick={() => downloadQR()} className="button primary">
//                                     <Download size={16} /> Download PNG
//                                 </button>
//                                 <button onClick={() => copyUrl()} className="button secondary">
//                                     <Copy size={16} /> Copy URL
//                                 </button>
//                             </div>
//                         </div>
//                     ) : (
//                         <div className="qr-empty-preview">
//                             <div className="qr-empty-icon"><QrCode size={38} /></div>
//                             <strong>No QR code generated yet</strong>
//                             <p>Enter a URL to generate your QR code.</p>
//                         </div>
//                     )}
//                 </section>

//                 <section className="panel qr-history-panel">
//                     <div className="panel-heading qr-history-heading">
//                         <div>
//                             <h2>QR Code History</h2>
//                             <p>{history.length} QR code{history.length !== 1 ? "s" : ""} generated</p>
//                         </div>

//                         {history.length > 0 && (
//                             <button
//                                 onClick={() => setClearConfirmOpen(true)}
//                                 className="button qr-clear-button"
//                             >
//                                 <Trash2 size={15} /> Clear History
//                             </button>
//                         )}
//                     </div>

//                     {loadingHistory ? (
//                         <div className="qr-empty-preview qr-history-empty"><p>Loading QR history...</p></div>
//                     ) : history.length === 0 ? (
//                         <div className="qr-empty-preview qr-history-empty">
//                             <div className="qr-empty-icon"><QrCode size={34} /></div>
//                             <strong>No QR codes generated yet</strong>
//                             <p>Your generated codes will appear here.</p>
//                         </div>
//                     ) : (
//                         <div className="qr-history-list">
//                             {history.map((item) => (
//                                 <div key={item._id} className="qr-history-item">
//                                     <div className="qr-history-info">
//                                         <strong>{item.url}</strong>
//                                         <span>{new Date(item.createdAt).toLocaleString()}</span>
//                                     </div>

//                                     <div className="qr-row-actions">
//                                         <button onClick={() => regenerateQR(item)} title="Preview QR"><QrCode size={16} /></button>
//                                         <button onClick={() => copyUrl(item.url)} title="Copy URL"><Copy size={16} /></button>
//                                         <button
//                                             onClick={async () => {
//                                                 const image = await QRCode.toDataURL(item.url, {
//                                                     width: 600,
//                                                     margin: 3,
//                                                     errorCorrectionLevel: "H",
//                                                 });
//                                                 downloadQR(image, `qr-${item._id}.png`);
//                                             }}
//                                             title="Download QR"
//                                         ><Download size={16} /></button>
//                                         <a href={item.url} target="_blank" rel="noopener noreferrer" title="Open URL">
//                                             <ExternalLink size={16} />
//                                         </a>
//                                         <button onClick={() => deleteQR(item._id)} title="Delete" className="qr-delete-action">
//                                             <Trash2 size={16} />
//                                         </button>
//                                     </div>
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </section>
//             </div>

//             {clearConfirmOpen && (
//                 <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setClearConfirmOpen(false)}>
//                     <section className="modal qr-confirm-modal">
//                         <div className="modal-heading">
//                             <div className="qr-confirm-heading">
//                                 <div className="qr-confirm-icon"><AlertTriangle size={20} /></div>
//                                 <div>
//                                     <h2>Clear QR history?</h2>
//                                     <p>Are you sure you want to delete all generated QR codes?</p>
//                                 </div>
//                             </div>
//                             <button className="icon-button" onClick={() => setClearConfirmOpen(false)}><X size={19} /></button>
//                         </div>
//                         <div className="modal-actions">
//                             <button className="button secondary" onClick={() => setClearConfirmOpen(false)}>Cancel</button>
//                             <button className="button qr-confirm-delete" onClick={clearHistory}>
//                                 <Trash2 size={15} /> Delete All
//                             </button>
//                         </div>
//                     </section>
//                 </div>
//             )}
//         </div>
//     );
// }




import { useState, useEffect, useMemo, useRef } from "react";
import QRCodeStyling from "qr-code-styling";
import { QrCode, Download, Copy, Trash2, Link, ExternalLink, AlertTriangle, X, Palette, ImagePlus, RotateCcw, } from "lucide-react";
import { apiRequest } from "../lib/api";

// Creates consistent QR options for preview and downloads.
const buildQROptions = ({ data, foregroundColor, backgroundColor, dotStyle, cornerSquareStyle, cornerDotStyle, logoImage, }) => ({
    width: 600,
    height: 600,
    type: "svg",
    data,
    margin: 15,

    qrOptions: {
        errorCorrectionLevel: "H",
        mode: "Byte",
    },

    dotsOptions: {
        color: foregroundColor,
        type: dotStyle,
    },

    backgroundOptions: {
        color: backgroundColor,
    },

    cornersSquareOptions: {
        color: foregroundColor,
        type: cornerSquareStyle,
    },

    cornersDotOptions: {
        color: foregroundColor,
        type: cornerDotStyle,
    },

    ...(logoImage
        ? {
            image: logoImage,
            imageOptions: {
                crossOrigin: "anonymous",
                hideBackgroundDots: true,
                imageSize: 0.25,
                margin: 8,
            },
        }
        : {}),
});
const QR_ICONS = [
    {
        id: "utensils",
        name: "Fork & Spoon",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <g fill="none" stroke="#111111" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M25 12 V42 M13 12 V30 Q13 42 25 42 Q37 42 37 30 V12 M25 42 V88"/>
        <path d="M65 12 V88 M65 12 Q85 25 85 45 Q85 55 65 55"/>
      </g>
    </svg>`,
    },
    {
        id: "coffee",
        name: "Coffee",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <g fill="none" stroke="#111111" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M15 35 H70 V70 Q70 85 55 85 H30 Q15 85 15 70 Z"/>
        <path d="M70 45 H78 Q92 45 92 58 Q92 72 70 72"/>
        <path d="M30 20 Q25 12 32 7 M48 20 Q43 12 50 7"/>
      </g>
    </svg>`,
    },
    {
        id: "burger",
        name: "Burger",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <g fill="none" stroke="#111111" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 43 Q15 15 50 15 Q85 15 88 43 Z"/>
        <path d="M12 52 H88 M15 63 H85 M20 78 H80"/>
        <path d="M30 32 H31 M50 25 H51 M68 33 H69"/>
      </g>
    </svg>`,
    },
    {
        id: "shopping",
        name: "Shopping",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <g fill="none" stroke="#111111" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M15 35 H85 L78 87 H22 Z"/>
        <path d="M35 35 Q35 12 50 12 Q65 12 65 35"/>
      </g>
    </svg>`,
    },
    {
        id: "website",
        name: "Website",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <g fill="none" stroke="#111111" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="50" cy="50" r="38"/>
        <path d="M12 50 H88 M50 12 Q25 50 50 88 M50 12 Q75 50 50 88"/>
      </g>
    </svg>`,
    },
    {
        id: "location",
        name: "Location",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <g fill="none" stroke="#111111" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M50 90 Q15 53 15 35 A35 35 0 1 1 85 35 Q85 53 50 90 Z"/>
        <circle cx="50" cy="35" r="11"/>
      </g>
    </svg>`,
    },
];

const svgToDataUrl = (svg, color = "#111111") => {
    const coloredSvg = svg
        .replace(/currentColor/gi, color)
        .replace(/#111111/gi, color);

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(coloredSvg)}`;
};

export default function QRCodeGenerator({ notify }) {
    const [url, setUrl] = useState("");
    const [previewUrl, setPreviewUrl] = useState("");
    const [iconColor, setIconColor] = useState("#000000");
    const [history, setHistory] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");
    const [clearConfirmOpen, setClearConfirmOpen] = useState(false);

    // QR customization
    const [foregroundColor, setForegroundColor] = useState("#000000");
    const [backgroundColor, setBackgroundColor] = useState("#FFFFFF");

    const [dotStyle, setDotStyle] = useState("square");
    const [cornerSquareStyle, setCornerSquareStyle] = useState("square");
    const [cornerDotStyle, setCornerDotStyle] = useState("square");

    const [logoImage, setLogoImage] = useState("");
    const [logoName, setLogoName] = useState("");

    const qrCodeRef = useRef(null);
    const qrPreviewRef = useRef(null);

    const [selectedIcon, setSelectedIcon] = useState("");
    const [selectedIconName, setSelectedIconName] = useState("");

    // Generate options from current customization settings.
    const qrOptions = useMemo(() => {
        if (!previewUrl) return null;

        const selectedIconImage = selectedIcon
            ? svgToDataUrl(selectedIcon, iconColor)
            : "";

        return buildQROptions({
            data: previewUrl,
            foregroundColor,
            backgroundColor,
            dotStyle,
            cornerSquareStyle,
            cornerDotStyle,
            logoImage: logoImage || selectedIconImage,
        });
    }, [
        previewUrl,
        foregroundColor,
        backgroundColor,
        dotStyle,
        cornerSquareStyle,
        cornerDotStyle,
        logoImage,
        selectedIcon,
        iconColor,
    ]);

    // Fetch saved QR history.
    useEffect(() => {
        fetchHistory();
    }, []);

    // Create/update live QR preview whenever settings change.
    useEffect(() => {
        if (!qrOptions || !qrPreviewRef.current) return;

        if (!qrCodeRef.current) {
            qrCodeRef.current = new QRCodeStyling(qrOptions);

            qrPreviewRef.current.innerHTML = "";
            qrCodeRef.current.append(qrPreviewRef.current);
        } else {
            qrCodeRef.current.update(qrOptions);
        }
    }, [qrOptions]);

    const fetchHistory = async () => {
        try {
            setLoadingHistory(true);

            const response = await apiRequest("/qr-codes");

            setHistory(response.data || []);
        } catch (error) {
            console.error("Failed to fetch QR history:", error);
            notify?.(error.message || "Failed to load QR history.", "error");
        } finally {
            setLoadingHistory(false);
        }
    };

    // Normalize and validate URL.
    const normalizeUrl = (inputUrl) => {
        let cleanUrl = inputUrl.trim();

        if (!cleanUrl) {
            throw new Error("Please enter a URL.");
        }

        if (!/^https?:\/\//i.test(cleanUrl)) {
            cleanUrl = `https://${cleanUrl}`;
        }

        let parsedUrl;

        try {
            parsedUrl = new URL(cleanUrl);
        } catch {
            throw new Error("Please enter a valid URL.");
        }

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            throw new Error("Only HTTP and HTTPS URLs are supported.");
        }

        if (!parsedUrl.hostname.includes(".")) {
            throw new Error("Please enter a valid website URL.");
        }

        return cleanUrl;
    };

    // Generate QR and optionally save its URL to MongoDB.
    // const generateQR = async (inputUrl = url, saveToHistory = true) => {
    //     setError("");

    //     let cleanUrl;

    //     try {
    //         cleanUrl = normalizeUrl(inputUrl);
    //     } catch (err) {
    //         setError(err.message);
    //         return;
    //     }

    //     setLoading(true);

    //     // Update preview immediately. Customization is applied by the preview effect.
    //     setUrl(cleanUrl);
    //     setPreviewUrl(cleanUrl);

    //     if (saveToHistory) {
    //         try {
    //             const response = await apiRequest("/qr-codes", {
    //                 method: "POST",
    //                 body: JSON.stringify({
    //                     url: cleanUrl,
    //                     title: "",

    //                     settings: {
    //                         foregroundColor,
    //                         backgroundColor,
    //                         dotStyle,
    //                         cornerSquareStyle,
    //                         cornerDotStyle,

    //                         centerImageType: logoImage
    //                             ? "logo"
    //                             : selectedIcon
    //                                 ? "icon"
    //                                 : "none",

    //                         centerIcon: selectedIconName,
    //                         logoName,
    //                     },
    //                 }),
    //             });

    //             setHistory((prev) => [response.data, ...prev]);

    //             notify?.("QR code generated and saved successfully.");
    //         } catch (err) {
    //             console.error("Failed to save QR code:", err);

    //             setError(
    //                 "QR code was generated, but could not be saved to history: " +
    //                 err.message
    //             );
    //         }
    //     }

    //     setLoading(false);
    // };

    const generateQR = async () => {
        setError("");

        let cleanUrl;

        try {
            cleanUrl = normalizeUrl(url);
        } catch (err) {
            setError(err.message);
            return;
        }

        setLoading(true);


        try {
            const response = await apiRequest("/qr-codes", {
                method: "POST",
                body: JSON.stringify({
                    url: cleanUrl,
                    title: "",
                    settings: {
                        foregroundColor,
                        backgroundColor,
                        dotStyle,
                        cornerSquareStyle,
                        cornerDotStyle,
                        iconColor,
                        centerImageType: logoImage
                            ? "logo"
                            : selectedIcon
                                ? "icon"
                                : "none",
                        centerIcon: selectedIconName,
                        logoName,
                    },
                }),
            });

            setHistory((prev) => [response.data, ...prev]);

            notify?.("QR code generated and saved successfully.");
        } catch (err) {
            console.error("Failed to save QR code:", err);
            setError(err.message || "Failed to save QR code.");
        } finally {
            setLoading(false);
        }

    };

    // Download the currently displayed customized QR.
    const downloadQR = async () => {
        if (!qrCodeRef.current || !previewUrl) return;

        try {
            await qrCodeRef.current.download({
                name: "pocketwise-qr-code",
                extension: "png",
            });
        } catch (err) {
            console.error("QR download failed:", err);
            notify?.("Unable to download QR code.", "error");
        }
    };

    // Download a history item's QR using the currently selected styling.
    const downloadHistoryQR = async (item) => {
        try {
            const options = buildQROptions({
                data: item.url,
                foregroundColor,
                backgroundColor,
                dotStyle,
                cornerSquareStyle,
                cornerDotStyle,
                logoImage:
                    logoImage ||
                    (selectedIcon ? svgToDataUrl(selectedIcon, iconColor) : ""),
            });

            const qrCode = new QRCodeStyling(options);

            await qrCode.download({
                name: `qr-${item._id}`,
                extension: "png",
            });
        } catch (err) {
            console.error("History QR download failed:", err);
            notify?.("Unable to download QR code.", "error");
        }
    };

    const copyUrl = async (value = previewUrl) => {
        if (!value) return;

        try {
            await navigator.clipboard.writeText(value);
            notify?.("URL copied to clipboard.");
        } catch {
            notify?.("Unable to copy URL.", "error");
        }
    };

    // Load an existing QR into the live preview without creating a duplicate record.
    const regenerateQR = async (item) => {
        setUrl(item.url);
        setPreviewUrl(item.url);
        setError("");

        notify?.("QR code loaded into preview.");
    };

    // Delete one QR code.
    const deleteQR = async (id) => {
        try {
            await apiRequest(`/qr-codes/${id}`, {
                method: "DELETE",
            });

            setHistory((prev) => prev.filter((item) => item._id !== id));

            notify?.("QR code deleted successfully.");
        } catch (err) {
            console.error("Failed to delete QR code:", err);
            notify?.(err.message || "Failed to delete QR code.", "error");
        }
    };

    // Delete all QR history.
    const clearHistory = async () => {
        try {
            await apiRequest("/qr-codes", {
                method: "DELETE",
            });

            setHistory([]);
            setClearConfirmOpen(false);

            notify?.("All generated QR codes deleted.");
        } catch (err) {
            console.error("Failed to clear history:", err);
            notify?.(err.message || "Failed to clear history.", "error");
        }
    };

    // Upload and validate center logo.
    const handleLogoUpload = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            notify?.("Please select an image file.", "error");
            event.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            notify?.("Logo must be smaller than 2 MB.", "error");
            event.target.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            setLogoImage(reader.result);
            setLogoName(file.name);

            setSelectedIcon("");
            setSelectedIconName("");

            notify?.("Logo added to QR code.");
        };

        reader.onerror = () => {
            notify?.("Unable to read logo image.", "error");
        };

        reader.readAsDataURL(file);
    };

    const removeLogo = () => {
        setLogoImage("");
        setLogoName("");
        setSelectedIcon("");
        setSelectedIconName("");

        notify?.("Center image removed.");
    };

    const selectBuiltInIcon = (icon) => {
        setSelectedIcon(icon.svg);
        setSelectedIconName(icon.name);

        // Remove uploaded logo when selecting a built-in icon.
        setLogoImage("");
        setLogoName("");
    };

    // Reset all visual customization settings.
    const resetCustomization = () => {
        setForegroundColor("#000000");
        setBackgroundColor("#FFFFFF");
        setDotStyle("square");
        setCornerSquareStyle("square");
        setCornerDotStyle("square");
        setLogoImage("");
        setLogoName("");
        setSelectedIcon("");
        setSelectedIconName("");
        setIconColor("#000000");
    };

    return (
        <div className="page-content qr-page">

            {/* Page heading */}
            <div className="page-heading">
                <div>
                    <div className="eyebrow">POCKETWISE WORKSPACE</div>
                    <h1>QR Code Generator</h1>
                    <p>
                        Generate, customize, download, and manage QR codes for your URLs.
                    </p>
                </div>
            </div>

            <div className="qr-generator-grid">

                {/* Generator and customization */}
                <section className="panel qr-generator-panel">

                    <div className="panel-heading">
                        <div>
                            <h2>Generate QR Code</h2>
                            <p>Create a customized QR code from a website URL.</p>
                        </div>

                        <div className="stat-icon purple">
                            <QrCode size={18} />
                        </div>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            generateQR();
                        }}
                        className="qr-form"
                    >
                        <label className="field">
                            <span>Website URL</span>

                            <div className="qr-input-wrap">
                                <Link size={17} />

                                <input
                                    type="text"
                                    value={url}
                                    onChange={(e) => {
                                        const value = e.target.value;

                                        setUrl(value);
                                        setError("");

                                        if (!value.trim()) {
                                            setPreviewUrl("");
                                            return;
                                        }

                                        try {
                                            const normalizedUrl = normalizeUrl(value);
                                            setPreviewUrl(normalizedUrl);
                                        } catch {
                                            setPreviewUrl("");
                                        }
                                    }}
                                    placeholder="https://example.com"
                                />
                            </div>

                            <small>
                                HTTPS will be added automatically if missing.
                            </small>
                        </label>

                        {error && (
                            <p className="inline-error">
                                <AlertTriangle size={15} />
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="button primary qr-primary-button"
                        >
                            <QrCode size={17} />
                            {loading ? "Generating..." : "Generate QR Code"}
                        </button>
                    </form>

                    {/* Customization options */}
                    <div className="qr-customization-section">

                        <div className="qr-customization-heading">
                            <div>
                                <h3>
                                    <Palette size={17} />
                                    Customize QR Code
                                </h3>

                                <p>Personalize your QR code appearance.</p>
                            </div>

                            <button
                                type="button"
                                onClick={resetCustomization}
                                className="button secondary qr-reset-button"
                            >
                                <RotateCcw size={14} />
                                Reset
                            </button>
                        </div>

                        {/* Colors */}
                        <div className="qr-customization-block">
                            <strong>Colors</strong>

                            <div className="qr-color-grid">
                                <label className="qr-color-control">
                                    <span>QR Color</span>

                                    <div className="qr-color-picker">
                                        <input
                                            type="color"
                                            value={foregroundColor}
                                            onChange={(e) =>
                                                setForegroundColor(e.target.value)
                                            }
                                        />

                                        <span>{foregroundColor.toUpperCase()}</span>
                                    </div>
                                </label>

                                <label className="qr-color-control">
                                    <span>Background</span>

                                    <div className="qr-color-picker">
                                        <input
                                            type="color"
                                            value={backgroundColor}
                                            onChange={(e) =>
                                                setBackgroundColor(e.target.value)
                                            }
                                        />

                                        <span>{backgroundColor.toUpperCase()}</span>
                                    </div>
                                </label>
                            </div>

                            <div className="qr-preset-colors">
                                {[
                                    ["#000000", "#FFFFFF"],
                                    ["#1D4ED8", "#FFFFFF"],
                                    ["#15803D", "#FFFFFF"],
                                    ["#7C3AED", "#FFFFFF"],
                                    ["#FFFFFF", "#1E293B"],
                                    ["#9F1239", "#FFF1F2"],
                                ].map(([foreground, background]) => (
                                    <button
                                        key={`${foreground}-${background}`}
                                        type="button"
                                        title={`${foreground} on ${background}`}
                                        onClick={() => {
                                            setForegroundColor(foreground);
                                            setBackgroundColor(background);
                                        }}
                                        className="qr-preset-swatch"
                                        style={{
                                            background: background,
                                            borderColor: foreground,
                                        }}
                                    >
                                        <span style={{ color: foreground }}>●</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Pattern styles */}
                        <div className="qr-customization-block">
                            <strong>QR Pattern</strong>

                            <label className="field">
                                <span>Dot Style</span>

                                <select
                                    value={dotStyle}
                                    onChange={(e) => setDotStyle(e.target.value)}
                                >
                                    <option value="square">Square</option>
                                    <option value="rounded">Rounded</option>
                                    <option value="dots">Dots</option>
                                    <option value="extra-rounded">Extra Rounded</option>
                                    <option value="classy">Classy</option>
                                    <option value="classy-rounded">Classy Rounded</option>
                                </select>
                            </label>

                            <div className="qr-color-grid">
                                <label className="field">
                                    <span>Corner Square</span>

                                    <select
                                        value={cornerSquareStyle}
                                        onChange={(e) =>
                                            setCornerSquareStyle(e.target.value)
                                        }
                                    >
                                        <option value="square">Square</option>
                                        <option value="extra-rounded">Rounded</option>
                                        <option value="dot">Dot</option>
                                    </select>
                                </label>

                                <label className="field">
                                    <span>Corner Dot</span>

                                    <select
                                        value={cornerDotStyle}
                                        onChange={(e) =>
                                            setCornerDotStyle(e.target.value)
                                        }
                                    >
                                        <option value="square">Square</option>
                                        <option value="dot">Dot</option>
                                    </select>
                                </label>
                            </div>
                        </div>

                        {/* Logo upload */}
                        <div className="qr-customization-block">
                            <strong>Center Logo</strong>

                            <label className="qr-logo-upload">
                                <ImagePlus size={19} />

                                <span>
                                    {logoName || "Upload your logo"}
                                </span>

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleLogoUpload}
                                    hidden
                                />
                            </label>
                            <div className="qr-customization-block">
                                <strong>Built-in Icons</strong>

                                <p className="qr-icon-description">
                                    Choose an icon to display in the center of your QR code.
                                </p>

                                <div className="qr-icon-grid">
                                    {QR_ICONS.map((icon) => (
                                        <button
                                            key={icon.id}
                                            type="button"
                                            className={`qr-icon-option ${selectedIconName === icon.name ? "active" : ""
                                                }`}
                                            onClick={() => selectBuiltInIcon(icon)}
                                            title={icon.name}
                                        >
                                            <img
                                                src={svgToDataUrl(icon.svg, iconColor)}
                                                alt={icon.name}
                                                key={`${icon.id}-${iconColor}`}
                                            />

                                            <span>{icon.name}</span>
                                        </button>
                                    ))}
                                </div>

                                {selectedIcon && (
                                    <div className="qr-color-control qr-center-icon-color">
                                        <span>Center Icon Color</span>

                                        <div className="qr-color-picker">
                                            <input
                                                type="color"
                                                value={iconColor}
                                                onChange={(e) => setIconColor(e.target.value)}
                                            />

                                            <span>{iconColor.toUpperCase()}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {logoImage && (
                                <div className="qr-logo-preview">
                                    <img src={logoImage} alt="Uploaded logo" />

                                    <span>{logoName}</span>

                                    <button
                                        type="button"
                                        onClick={removeLogo}
                                        title="Remove logo"
                                    >
                                        <X size={15} />
                                    </button>
                                </div>
                            )}

                            <small className="qr-logo-hint">
                                Maximum file size: 2 MB. PNG or JPG recommended.
                            </small>
                        </div>
                    </div>
                </section>

                {/* QR Preview */}
                <section className="panel qr-preview-panel">

                    <div className="panel-heading">
                        <div>
                            <h2>QR Code Preview</h2>
                            <p>Your QR code updates as you customize it.</p>
                        </div>
                    </div>

                    {previewUrl ? (
                        <div className="qr-preview-content">

                            <div className="qr-image-wrap qr-styled-preview">
                                <div ref={qrPreviewRef} />
                            </div>

                            <p className="qr-preview-url">{previewUrl}</p>

                            <div className="qr-preview-actions">
                                <button
                                    type="button"
                                    onClick={downloadQR}
                                    className="button primary"
                                >
                                    <Download size={16} />
                                    Download PNG
                                </button>

                                <button
                                    type="button"
                                    onClick={() => copyUrl()}
                                    className="button secondary"
                                >
                                    <Copy size={16} />
                                    Copy URL
                                </button>
                            </div>

                            <p className="qr-preview-hint">
                                Test your QR code with a phone before printing.
                            </p>
                        </div>
                    ) : (
                        <div className="qr-empty-preview">
                            <div className="qr-empty-icon">
                                <QrCode size={38} />
                            </div>

                            <strong>No QR code generated yet</strong>
                            <p>Enter a URL to generate and customize your QR code.</p>
                        </div>
                    )}
                </section>

                {/* History */}
                <section className="panel qr-history-panel">

                    <div className="panel-heading qr-history-heading">
                        <div>
                            <h2>QR Code History</h2>
                            <p>
                                {history.length} QR code
                                {history.length !== 1 ? "s" : ""} generated
                            </p>
                        </div>

                        {history.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setClearConfirmOpen(true)}
                                className="button qr-clear-button"
                            >
                                <Trash2 size={15} />
                                Clear History
                            </button>
                        )}
                    </div>

                    {loadingHistory ? (
                        <div className="qr-empty-preview qr-history-empty">
                            <p>Loading QR history...</p>
                        </div>
                    ) : history.length === 0 ? (
                        <div className="qr-empty-preview qr-history-empty">
                            <div className="qr-empty-icon">
                                <QrCode size={34} />
                            </div>

                            <strong>No QR codes generated yet</strong>
                            <p>Your generated codes will appear here.</p>
                        </div>
                    ) : (
                        <div className="qr-history-list">
                            {history.map((item) => (
                                <div key={item._id} className="qr-history-item">

                                    <div className="qr-history-info">
                                        <strong>{item.url}</strong>

                                        <span>
                                            {new Date(item.createdAt).toLocaleString()}
                                        </span>
                                    </div>

                                    <div className="qr-row-actions">

                                        <button
                                            type="button"
                                            onClick={() => regenerateQR(item)}
                                            title="Preview QR"
                                        >
                                            <QrCode size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => copyUrl(item.url)}
                                            title="Copy URL"
                                        >
                                            <Copy size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => downloadHistoryQR(item)}
                                            title="Download customized QR"
                                        >
                                            <Download size={16} />
                                        </button>

                                        <a
                                            href={item.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Open URL"
                                        >
                                            <ExternalLink size={16} />
                                        </a>

                                        <button
                                            type="button"
                                            onClick={() => deleteQR(item._id)}
                                            title="Delete"
                                            className="qr-delete-action"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Clear History Confirmation */}
            {clearConfirmOpen && (
                <div
                    className="modal-backdrop"
                    onMouseDown={(e) =>
                        e.target === e.currentTarget &&
                        setClearConfirmOpen(false)
                    }
                >
                    <section className="modal qr-confirm-modal">

                        <div className="modal-heading">
                            <div className="qr-confirm-heading">

                                <div className="qr-confirm-icon">
                                    <AlertTriangle size={20} />
                                </div>

                                <div>
                                    <h2>Clear QR history?</h2>
                                    <p>
                                        Are you sure you want to delete all generated QR codes?
                                    </p>
                                </div>
                            </div>

                            <button
                                className="icon-button"
                                onClick={() => setClearConfirmOpen(false)}
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="modal-actions">
                            <button
                                className="button secondary"
                                onClick={() => setClearConfirmOpen(false)}
                            >
                                Cancel
                            </button>

                            <button
                                className="button qr-confirm-delete"
                                onClick={clearHistory}
                            >
                                <Trash2 size={15} />
                                Delete All
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}
