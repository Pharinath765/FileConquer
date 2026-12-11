
package com.fileconquer.backend.controller;

import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Iterator;
import java.util.Locale;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageInputStream;
import javax.imageio.stream.ImageOutputStream;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://fileconquer.netlify.app",
    "https://fileconquer.in",
    "https://www.fileconquer.in"
})
public class ImageCompressionController {

    private static final long MIN_TARGET_KB = 1;
    private static final long MAX_TARGET_KB = 20 * 1024;
    private static final long MAX_FILE_SIZE = 20 * 1024 * 1024;

    private static final float MIN_JPEG_QUALITY = 0.05f;
    private static final float MAX_JPEG_QUALITY = 0.95f;

    @PostMapping("/api/images/compress")
    public ResponseEntity<byte[]> compressImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "targetSizeKB", defaultValue = "1024")
            long targetSizeKB) throws IOException {

        // 1. Validate the uploaded file.
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            return ResponseEntity.status(413).build();
        }

        // 2. Validate the requested output size.
        if (targetSizeKB < MIN_TARGET_KB ||
                targetSizeKB > MAX_TARGET_KB) {
            return ResponseEntity.badRequest().build();
        }

        long targetSizeBytes = targetSizeKB * 1024;

        // 3. Detect the actual image format from its contents.
        BufferedImage image;
        String format;

        try (ImageInputStream input =
                     ImageIO.createImageInputStream(file.getInputStream())) {

            if (input == null) {
                return ResponseEntity.badRequest().build();
            }

            Iterator<ImageReader> readers =
                    ImageIO.getImageReaders(input);

            if (!readers.hasNext()) {
                return ResponseEntity.badRequest().build();
            }

            ImageReader reader = readers.next();

            try {
                reader.setInput(input);

                format = reader.getFormatName()
                        .toLowerCase(Locale.ROOT);

                if (format.equals("jpg")) {
                    format = "jpeg";
                }

                // Currently supported formats.
                if (!format.equals("jpeg") && !format.equals("png")) {
                    return ResponseEntity.badRequest().build();
                }

                image = reader.read(0);

            } finally {
                reader.dispose();
            }
        }

        if (image == null) {
            return ResponseEntity.badRequest().build();
        }

        // 4. Read the original image bytes.
        byte[] originalBytes = file.getBytes();
        System.out.println("========== IMAGE COMPRESSION DEBUG ==========");
System.out.println("File name: " + file.getOriginalFilename());
System.out.println("Original size (bytes): " + originalBytes.length);
System.out.println("Target size (KB): " + targetSizeKB);
System.out.println("Target size (bytes): " + targetSizeBytes);
System.out.println("Detected format: " + format);

        // 5. If the image already meets the target, return it unchanged.
        if (originalBytes.length <= targetSizeBytes) {
            return createDownloadResponse(originalBytes, format);
        }

        // 6. Compress according to the detected image format.
        byte[] compressedImage;

        if (format.equals("jpeg")) {

            // JPEG uses adjustable image quality.
            compressedImage = compressJpeg(
                    image,
                    targetSizeBytes
            );

        } else {

            // PNG uses lossless compression settings.
            compressedImage = compressPng(
                    image,
                    targetSizeBytes
            );
        }

        if (compressedImage == null) {
    System.out.println("ERROR: Compression could not reach target size.");
    return ResponseEntity.unprocessableEntity().build();
}

        // 7. Return the compressed image in its original format.
        return createDownloadResponse(compressedImage, format);
    }

    // JPEG COMPRESSION
    private byte[] compressJpeg(
            BufferedImage image,
            long targetSizeBytes) throws IOException {

        // JPEG does not support transparency.
        // Use a white background if the source has transparency.
        BufferedImage rgbImage = new BufferedImage(
                image.getWidth(),
                image.getHeight(),
                BufferedImage.TYPE_INT_RGB
        );

        Graphics2D graphics = rgbImage.createGraphics();

        graphics.setColor(java.awt.Color.WHITE);
        graphics.fillRect(
                0,
                0,
                rgbImage.getWidth(),
                rgbImage.getHeight()
        );

        graphics.drawImage(image, 0, 0, null);
        graphics.dispose();

        byte[] smallestImage =
                encodeImage(rgbImage, "jpeg", MIN_JPEG_QUALITY);

        if (smallestImage.length > targetSizeBytes) {
            return null;
        }

        byte[] bestImage = smallestImage;

        float low = MIN_JPEG_QUALITY;
        float high = MAX_JPEG_QUALITY;

        // Find the highest JPEG quality that fits the target.
        for (int i = 0; i < 12; i++) {

            float quality = (low + high) / 2;

            byte[] candidate =
                    encodeImage(rgbImage, "jpeg", quality);

            if (candidate.length <= targetSizeBytes) {
                bestImage = candidate;
                low = quality;
            } else {
                high = quality;
            }
        }

        return bestImage;
    }

    // PNG COMPRESSION
    private byte[] compressPng(
            BufferedImage image,
            long targetSizeBytes) throws IOException {

        // PNG compression is lossless.
        // A higher compression setting requests stronger compression.
        byte[] smallestImage =
                encodeImage(image, "png", 1.0f);

        if (smallestImage.length > targetSizeBytes) {
            return null;
        }

        byte[] bestImage = smallestImage;

        float low = 0.0f;
        float high = 1.0f;

        // Find the least aggressive compression setting
        // that still fits the requested target.
        for (int i = 0; i < 12; i++) {

            float compression = (low + high) / 2;

            byte[] candidate =
                    encodeImage(image, "png", compression);

            if (candidate.length <= targetSizeBytes) {
                bestImage = candidate;
                high = compression;
            } else {
                low = compression;
            }
        }

        return bestImage;
    }

    // SHARED IMAGE ENCODER
    private byte[] encodeImage(
            BufferedImage image,
            String format,
            float quality) throws IOException {

        Iterator<ImageWriter> writers =
                ImageIO.getImageWritersByFormatName(format);

        if (!writers.hasNext()) {
            throw new IOException(
                    "Image format encoder is unavailable: " + format
            );
        }

        ImageWriter writer = writers.next();

        try (ByteArrayOutputStream output =
                     new ByteArrayOutputStream();

             ImageOutputStream imageOutput =
                     ImageIO.createImageOutputStream(output)) {

            writer.setOutput(imageOutput);

            ImageWriteParam parameters =
                    writer.getDefaultWriteParam();

            if (parameters.canWriteCompressed()) {

                parameters.setCompressionMode(
                        ImageWriteParam.MODE_EXPLICIT
                );

                parameters.setCompressionQuality(quality);
            }

            writer.write(
                    null,
                    new IIOImage(image, null, null),
                    parameters
            );

            imageOutput.flush();

            return output.toByteArray();

        } finally {
            writer.dispose();
        }
    }

    // DOWNLOAD RESPONSE
    private ResponseEntity<byte[]> createDownloadResponse(
            byte[] imageBytes,
            String format) {

        String extension = format.equals("jpeg") ? "jpg" : "png";

        MediaType contentType = format.equals("jpeg")
                ? MediaType.IMAGE_JPEG
                : MediaType.IMAGE_PNG;

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"compressed-image."
                                + extension + "\""
                )
                .contentType(contentType)
                .body(imageBytes);
    }
}
