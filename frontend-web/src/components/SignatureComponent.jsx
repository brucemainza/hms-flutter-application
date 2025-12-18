// SignatureComponent.jsx
"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { X, Pencil, Upload, ImageIcon } from "lucide-react";

export default function SignatureComponent({ onSaveSignature }) {
  const [activeTab, setActiveTab] = useState("draw");
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawnSignature, setHasDrawnSignature] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const canvasRef = useRef(null);
  const fileInputRef = useRef(null); // 🔑 AUTO-SAVE LOGIC: (Keep this)
  const lastSavedSignature = useRef(null);

  // 🔑 AUTO-SAVE LOGIC: (This is the block that needs modification)
  useEffect(() => {
    let signatureData = null;

    const signatureExists =
      activeTab === "draw"
        ? hasDrawnSignature
        : activeTab === "upload"
        ? !!processedImage
        : false;

    if (signatureExists) {
      if (activeTab === "draw" && canvasRef.current) {
        // If the signature is drawn, capture the current canvas data URL
        signatureData = canvasRef.current?.toDataURL("image/png");
      } else if (activeTab === "upload") {
        signatureData = processedImage;
      }
    } else {
      signatureData = null;
    }

    // ✅ FIX FOR INFINITE LOOP: Check if the data has actually changed
    // before calling the parent setter (onSaveSignature).
    if (signatureData !== lastSavedSignature.current) {
      if (signatureData !== undefined) {
        onSaveSignature(signatureData);
        // Update the ref to the new saved value
        lastSavedSignature.current = signatureData;
      }
    }
  }, [hasDrawnSignature, processedImage, activeTab, onSaveSignature]); // Dependencies remain the same

  useEffect(() => {
    if (activeTab === "draw" && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      ctx.scale(dpr, dpr);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const computedStyle = window.getComputedStyle(document.documentElement); // Using --primary color (as per your previous request)
      const signatureColor =
        computedStyle.getPropertyValue("--primary").trim() || "#000";

      ctx.strokeStyle = signatureColor;
      ctx.lineWidth = 2;
    }
  }, [activeTab]);

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { x, y } = getCoordinates(e);

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { x, y } = getCoordinates(e);

    ctx.lineTo(x, y);
    ctx.stroke();
    setHasDrawnSignature(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    setHasDrawnSignature(false);
  };

  const removeBackground = (imageData) => {
    const data = imageData.data;

    const corners = [
      { r: data[0], g: data[1], b: data[2] },
      {
        r: data[(imageData.width - 1) * 4],
        g: data[(imageData.width - 1) * 4 + 1],
        b: data[(imageData.width - 1) * 4 + 2],
      },
      {
        r: data[(imageData.height - 1) * imageData.width * 4],
        g: data[(imageData.height - 1) * imageData.width * 4 + 1],
        b: data[(imageData.height - 1) * imageData.width * 4 + 2],
      },
      {
        r: data[(imageData.height * imageData.width - 1) * 4],
        g: data[(imageData.height * imageData.width - 1) * 4 + 1],
        b: data[(imageData.height * imageData.width - 1) * 4 + 2],
      },
    ];

    const bgColor = {
      r: Math.round(corners.reduce((sum, c) => sum + c.r, 0) / 4),
      g: Math.round(corners.reduce((sum, c) => sum + c.g, 0) / 4),
      b: Math.round(corners.reduce((sum, c) => sum + c.b, 0) / 4),
    };

    const threshold = 50;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const distance = Math.sqrt(
        Math.pow(r - bgColor.r, 2) +
          Math.pow(g - bgColor.g, 2) +
          Math.pow(b - bgColor.b, 2)
      );

      if (distance < threshold) {
        data[i + 3] = 0;
      }
    }
    return imageData;
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      alert("File size must be less than 1MB");
      return;
    }

    const validTypes = [
      "image/png",
      "image/jpg",
      "image/jpeg",
      "image/bmp",
      "image/gif",
    ];
    if (!validTypes.includes(file.type)) {
      alert("Please upload a valid image file (png, jpg, jpeg, bmp, gif)");
      return;
    }

    setIsProcessing(true);
    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        setUploadedImage(event.target?.result);

        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const processedData = removeBackground(imageData);
        ctx.putImageData(processedData, 0, 0);

        setProcessedImage(canvas.toDataURL("image/png"));
        setIsProcessing(false);
      };
      img.src = event.target?.result;
    };

    reader.readAsDataURL(file);
  };

  const clearUpload = () => {
    setUploadedImage(null);
    setProcessedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const tabs = [
    { id: "draw", label: "Draw", icon: Pencil },
    { id: "upload", label: "Upload", icon: Upload },
  ];

  return (
    <div className="w-full max-w-lg bg-background rounded-xl shadow-lg border">
           {" "}
      <div className="p-4 sm:p-6">
               {" "}
        <div className="flex gap-4 sm:gap-6 border-b mb-4 sm:mb-6">
                   {" "}
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-3 px-1 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "text-foreground border-b-2 border-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="h-4 w-4" /> {tab.label}{" "}
            </button>
          ))}
                 {" "}
        </div>
               {" "}
        <div className="min-h-[160px] sm:min-h-[192px]">
                   {" "}
          {activeTab === "draw" && (
            <div className="relative">
                           {" "}
              <canvas
                ref={canvasRef}
                className="w-full h-40 sm:h-48 border border-dashed border-border rounded-lg cursor-crosshair touch-none bg-background"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />{" "}
              {!hasDrawnSignature && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  {" "}
                  <span className="text-muted-foreground text-sm">
                    Draw your signature here  {" "}
                  </span>{" "}
                </div>
              )}{" "}
              {hasDrawnSignature && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearCanvas}
                  className="absolute top-2 right-2 bg-transparent" // 🔑 REVERTED: Removed centering classes
                >
                  Clear{" "}
                </Button>
              )}{" "}
            </div>
          )}{" "}
          {activeTab === "upload" && (
            <div className="border border-dashed border-border rounded-lg h-40 sm:h-48 flex flex-col items-center justify-center bg-background relative">
              {" "}
              {isProcessing ? (
                <div className="text-center">
                  {" "}
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground mx-auto mb-2"></div>{" "}
                  <p className="text-sm text-muted-foreground">
                    Processing image...{" "}
                  </p>{" "}
                </div>
              ) : processedImage ? (
                <div className="relative w-full h-full p-4">
                  {" "}
                  <img
                    src={processedImage || "/placeholder.svg"}
                    alt="Uploaded signature"
                    className="w-full h-full object-contain"
                  />{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearUpload}
                    className="absolute top-2 right-2 bg-transparent" // 🔑 REVERTED: Removed centering classes
                  >
                    Clear{" "}
                  </Button>{" "}
                </div>
              ) : (
                <div className="text-center p-4">
                  {" "}
                  <p className="text-sm text-muted-foreground mb-1">
                    Upload a photo of your signature.{" "}
                  </p>{" "}
                  <p className="text-sm text-muted-foreground mb-1">
                    Max file size: 1MB{" "}
                  </p>{" "}
                  <p className="text-sm text-muted-foreground mb-4">
                    png, jpg, jpeg, bmp, gif{" "}
                  </p>
                  ={" "}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".png,.jpg,.jpeg,.bmp,.gif"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="signature-upload"
                  />
                  ={" "}
                  <Button
                    variant="default"
                    onClick={() => fileInputRef.current?.click()}
                    className="gap-2"
                  >
                    <ImageIcon className="h-4 w-4" />
                    Upload Photo{" "}
                  </Button>{" "}
                </div>
              )}{" "}
            </div>
          )}{" "}
        </div>{" "}
      </div>
      {/* 🔑 REVERTED: Original styling for the disclaimer block */}{" "}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 sm:p-6 pt-0 border-t mt-4">
        {/* 🔑 REVERTED: Simple flex layout */}{" "}
        <div className="flex my-3 items-start gap-2">
          {" "}
          <Checkbox
            id="terms"
            checked={agreedToTerms}
            onCheckedChange={(checked) => setAgreedToTerms(checked)} // 🔑 REVERTED: Removed mt-0.5 custom margin
          />{" "}
          <Label
            htmlFor="terms"
            className="text-xs w-auto sm:text-sm text-muted-foreground cursor-pointer" // 🔑 REVERTED: Removed pt-0.5 custom padding
          >
            I understand this is a legal representation of my signature.{" "}
          </Label>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
