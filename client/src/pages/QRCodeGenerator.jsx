import React, { useState, useEffect, useMemo, useRef } from "react";
import QRCodeStyling from "qr-code-styling";
import {
  QrCode,
  Download,
  Copy,
  Trash2,
  Link as LinkIcon,
  ExternalLink,
  AlertTriangle,
  X,
  Palette,
  ImagePlus,
  RotateCcw,
  Check,
  Shapes,
  Sparkles,
} from "lucide-react";
import { apiRequest } from "../lib/api";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Input,
  Select,
  FormField,
  Badge,
  EmptyState,
} from "../components/ui";

// Creates consistent QR options for preview and downloads.
const buildQROptions = ({
  data,
  foregroundColor,
  backgroundColor,
  dotStyle,
  cornerSquareStyle,
  cornerDotStyle,
  logoImage,
}) => ({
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
    name: "Dining",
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
    name: "Food",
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
    name: "Retail",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <g fill="none" stroke="#111111" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M15 35 H85 L78 87 H22 Z"/>
        <path d="M35 35 Q35 12 50 12 Q65 12 65 35"/>
      </g>
    </svg>`,
  },
  {
    id: "website",
    name: "Web link",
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

const COLOR_PRESETS = [
  { label: "PocketWise Navy", fg: "#1E3A5F", bg: "#FFFFFF" },
  { label: "Emerald Mint", fg: "#0D9488", bg: "#FFFFFF" },
  { label: "Deep Cobalt", fg: "#1E40AF", bg: "#FFFFFF" },
  { label: "Forest Emerald", fg: "#166534", bg: "#FFFFFF" },
  { label: "Warm Charcoal", fg: "#1E293B", bg: "#F8FAFC" },
  { label: "Crimson Accent", fg: "#9F1239", bg: "#FFF1F2" },
];

export default function QRCodeGenerator({ notify }) {
  const [url, setUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [iconColor, setIconColor] = useState("#1E3A5F");
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);

  // QR visual styling
  const [foregroundColor, setForegroundColor] = useState("#1E3A5F");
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

  // Generate options from current customization settings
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

  // Fetch saved QR history
  useEffect(() => {
    fetchHistory();
  }, []);

  // Create/update live QR preview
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

  // Normalize and validate URL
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
      throw new Error("Please enter a valid website URL.");
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Only HTTP and HTTPS URLs are supported.");
    }
    if (!parsedUrl.hostname.includes(".")) {
      throw new Error("Please enter a valid website domain.");
    }

    return cleanUrl;
  };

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
      notify?.("QR code generated and saved.");
    } catch (err) {
      console.error("Failed to save QR code:", err);
      setError(err.message || "Failed to save QR code.");
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = async () => {
    if (!qrCodeRef.current || !previewUrl) return;
    try {
      await qrCodeRef.current.download({
        name: "pocketwise-qr-code",
        extension: "png",
      });
      notify?.("QR code downloaded.");
    } catch (err) {
      console.error("QR download failed:", err);
      notify?.("Unable to download QR code.", "error");
    }
  };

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
        name: `pocketwise-qr-${item._id.slice(-6)}`,
        extension: "png",
      });
      notify?.("QR code downloaded.");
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

  const regenerateQR = (item) => {
    setUrl(item.url);
    setPreviewUrl(item.url);
    setError("");
    notify?.("QR code loaded into preview.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteQR = async (id) => {
    try {
      await apiRequest(`/qr-codes/${id}`, { method: "DELETE" });
      setHistory((prev) => prev.filter((item) => item._id !== id));
      notify?.("QR code deleted.");
    } catch (err) {
      console.error("Failed to delete QR code:", err);
      notify?.(err.message || "Failed to delete QR code.", "error");
    }
  };

  const clearHistory = async () => {
    try {
      await apiRequest("/qr-codes", { method: "DELETE" });
      setHistory([]);
      setClearConfirmOpen(false);
      notify?.("All generated QR codes deleted.");
    } catch (err) {
      console.error("Failed to clear history:", err);
      notify?.(err.message || "Failed to clear history.", "error");
    }
  };

  const handleLogoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      notify?.("Please select an image file (PNG, JPG, SVG).", "error");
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
    notify?.("Center graphic removed.");
  };

  const selectBuiltInIcon = (icon) => {
    setSelectedIcon(icon.svg);
    setSelectedIconName(icon.name);
    setLogoImage("");
    setLogoName("");
  };

  const resetCustomization = () => {
    setForegroundColor("#1E3A5F");
    setBackgroundColor("#FFFFFF");
    setDotStyle("square");
    setCornerSquareStyle("square");
    setCornerDotStyle("square");
    setLogoImage("");
    setLogoName("");
    setSelectedIcon("");
    setSelectedIconName("");
    setIconColor("#1E3A5F");
    notify?.("Styles reset to defaults.");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            QR Code Generator
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Create high-resolution branded QR codes for URLs, invoices, and payment links.
          </p>
        </div>
      </div>

      {/* Main Grid: Settings & Form on Left (7 cols), Sticky Preview on Right (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form & Styling */}
        <div className="lg:col-span-7 space-y-6">
          {/* URL Input Form Card */}
          <Card>
            <CardHeader>
              <CardTitle>Destination URL</CardTitle>
              <CardDescription>
                Enter the web address you want your QR code to open
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  generateQR();
                }}
                className="space-y-4"
              >
                <FormField label="Website or destination link" required>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <LinkIcon className="w-4 h-4" />
                    </div>
                    <Input
                      className="pl-9"
                      value={url}
                      onChange={(e) => {
                        const val = e.target.value;
                        setUrl(val);
                        setError("");
                        if (!val.trim()) {
                          setPreviewUrl("");
                          return;
                        }
                        try {
                          const normalized = normalizeUrl(val);
                          setPreviewUrl(normalized);
                        } catch {
                          setPreviewUrl("");
                        }
                      }}
                      placeholder="https://example.com/payment"
                    />
                  </div>
                </FormField>

                {error && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-2 text-xs text-rose-700">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    type="submit"
                    disabled={loading || !url.trim()}
                    className="w-full sm:w-auto"
                    icon={QrCode}
                  >
                    {loading ? "Saving to history..." : "Generate and save QR"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Customization Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <CardTitle>Visual customization</CardTitle>
                <CardDescription>
                  Tune colors, patterns, and center logos
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={resetCustomization}
                icon={RotateCcw}
              >
                Reset
              </Button>
            </CardHeader>
            <CardContent className="space-y-6 pt-5">
              {/* Colors */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 uppercase tracking-wider">
                  <Palette className="w-3.5 h-3.5 text-slate-500" />
                  <span>Color palette</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50/50 hover:bg-slate-50 cursor-pointer transition-colors">
                    <span className="text-xs font-medium text-slate-700">
                      QR Foreground
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={foregroundColor}
                        onChange={(e) => setForegroundColor(e.target.value)}
                        className="w-7 h-7 p-0 border border-slate-300 rounded cursor-pointer bg-transparent"
                      />
                      <span className="text-xs font-mono font-medium text-slate-700">
                        {foregroundColor.toUpperCase()}
                      </span>
                    </div>
                  </label>

                  <label className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50/50 hover:bg-slate-50 cursor-pointer transition-colors">
                    <span className="text-xs font-medium text-slate-700">
                      Background
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="w-7 h-7 p-0 border border-slate-300 rounded cursor-pointer bg-transparent"
                      />
                      <span className="text-xs font-mono font-medium text-slate-700">
                        {backgroundColor.toUpperCase()}
                      </span>
                    </div>
                  </label>
                </div>

                {/* Quick Swatches */}
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <span className="text-[11px] text-slate-500">Presets:</span>
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      title={preset.label}
                      onClick={() => {
                        setForegroundColor(preset.fg);
                        setBackgroundColor(preset.bg);
                      }}
                      className="inline-flex items-center gap-1.5 px-2 py-1 text-xs border rounded-md transition-colors hover:border-slate-400 bg-white cursor-pointer"
                      style={{
                        borderColor:
                          foregroundColor === preset.fg && backgroundColor === preset.bg
                            ? "#0F172A"
                            : "#E2E8F0",
                      }}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: preset.fg }}
                      />
                      <span className="text-[11px] text-slate-700">{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pattern Styles */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 uppercase tracking-wider">
                  <Shapes className="w-3.5 h-3.5 text-slate-500" />
                  <span>Pattern and corners</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <FormField label="Dot style">
                    <Select
                      value={dotStyle}
                      onChange={(e) => setDotStyle(e.target.value)}
                    >
                      <option value="square">Square</option>
                      <option value="rounded">Rounded</option>
                      <option value="dots">Dots</option>
                      <option value="extra-rounded">Extra Rounded</option>
                      <option value="classy">Classy</option>
                      <option value="classy-rounded">Classy Rounded</option>
                    </Select>
                  </FormField>

                  <FormField label="Corner border">
                    <Select
                      value={cornerSquareStyle}
                      onChange={(e) => setCornerSquareStyle(e.target.value)}
                    >
                      <option value="square">Square</option>
                      <option value="extra-rounded">Rounded</option>
                      <option value="dot">Dot</option>
                    </Select>
                  </FormField>

                  <FormField label="Corner dot">
                    <Select
                      value={cornerDotStyle}
                      onChange={(e) => setCornerDotStyle(e.target.value)}
                    >
                      <option value="square">Square</option>
                      <option value="dot">Dot</option>
                    </Select>
                  </FormField>
                </div>
              </div>

              {/* Center Logo or Built-in Icons */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-slate-500" />
                    <span>Center branding</span>
                  </div>
                  {(logoImage || selectedIcon) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={removeLogo}
                      className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 h-7 text-xs px-2"
                    >
                      Remove center graphic
                    </Button>
                  )}
                </div>

                {/* Built-in Icons */}
                <div>
                  <p className="text-xs text-slate-500 mb-2">
                    Pick a category icon or upload your brand logo
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {QR_ICONS.map((icon) => {
                      const isSelected = selectedIconName === icon.name;
                      return (
                        <button
                          key={icon.id}
                          type="button"
                          onClick={() => selectBuiltInIcon(icon)}
                          className={`flex flex-col items-center justify-center p-2.5 rounded-lg border text-center transition-all cursor-pointer ${
                            isSelected
                              ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                              : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <img
                            src={svgToDataUrl(
                              icon.svg,
                              isSelected ? "#FFFFFF" : iconColor
                            )}
                            alt={icon.name}
                            className="w-5 h-5 mb-1 shrink-0"
                          />
                          <span className="text-[10px] font-medium leading-tight truncate w-full">
                            {icon.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedIcon && (
                  <label className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50/50 mt-2">
                    <span className="text-xs font-medium text-slate-700">
                      Center icon color
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={iconColor}
                        onChange={(e) => setIconColor(e.target.value)}
                        className="w-7 h-7 p-0 border border-slate-300 rounded cursor-pointer bg-transparent"
                      />
                      <span className="text-xs font-mono font-medium text-slate-700">
                        {iconColor.toUpperCase()}
                      </span>
                    </div>
                  </label>
                )}

                {/* Custom Logo Upload */}
                <div className="pt-2">
                  <label className="flex items-center justify-center gap-2 p-3.5 border-2 border-dashed border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100/60 transition-colors cursor-pointer text-slate-600 hover:text-slate-900">
                    <ImagePlus className="w-4 h-4 text-slate-500" />
                    <span className="text-xs font-medium">
                      {logoName ? `Replace: ${logoName}` : "Upload custom logo file (PNG, JPG)"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Max size 2MB. Square transparent PNG recommended for crisp scans.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Sticky Live Preview & History */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
          {/* Live Preview Card */}
          <Card className="overflow-hidden">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle>Live preview</CardTitle>
              <CardDescription>
                Updates automatically as you customize options
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {previewUrl ? (
                <div className="space-y-4">
                  {/* QR Canvas Container */}
                  <div className="flex items-center justify-center p-6 bg-white border border-slate-100 rounded-xl shadow-xs mx-auto max-w-[280px]">
                    <div ref={qrPreviewRef} className="w-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-auto" />
                  </div>

                  <div className="text-center space-y-1">
                    <p className="text-xs font-mono text-slate-600 truncate max-w-xs mx-auto">
                      {previewUrl}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Scan with your phone camera before printing or publishing
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <Button
                      variant="primary"
                      onClick={downloadQR}
                      icon={Download}
                    >
                      Download PNG
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => copyUrl()}
                      icon={Copy}
                    >
                      Copy URL
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                    <QrCode className="w-6 h-6" />
                  </div>
                  <h3 className="text-xs font-semibold text-slate-800">
                    No active QR preview
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Type a destination URL on the left to see your styled QR code render here.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* History List Card */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <CardTitle>Saved QR codes</CardTitle>
                <CardDescription>
                  {history.length} {history.length === 1 ? "code" : "codes"} in library
                </CardDescription>
              </div>
              {history.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setClearConfirmOpen(true)}
                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 h-7 text-xs px-2"
                  icon={Trash2}
                >
                  Clear all
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-0 max-h-[380px] overflow-y-auto">
              {loadingHistory ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Loading QR library...
                </div>
              ) : history.length === 0 ? (
                <EmptyState
                  icon={QrCode}
                  title="No codes saved yet"
                  description="Generated QR codes will be saved in this library."
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {history.map((item) => (
                    <div
                      key={item._id}
                      className="p-3.5 hover:bg-slate-50/70 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {item.url}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {new Date(item.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => regenerateQR(item)}
                          title="Preview in viewer"
                          className="h-12 w-12 p-0"
                        >
                          <QrCode className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyUrl(item.url)}
                          title="Copy destination link"
                          className="h-12 w-12 p-0"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => downloadHistoryQR(item)}
                          title="Download PNG"
                          className="h-12 w-12 p-0"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open URL in new tab"
                          className="h-12 w-12 inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteQR(item._id)}
                          title="Delete from history"
                          className="h-12 w-12 p-0 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Clear Confirmation Modal */}
      {clearConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setClearConfirmOpen(false);
          }}
        >
          <div className="w-full max-w-sm bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-900">
                  Delete all saved QR codes?
                </h3>
                <p className="text-xs text-slate-500">
                  This action removes your entire QR code history and cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setClearConfirmOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={clearHistory}
                icon={Trash2}
              >
                Delete all
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
