
package com.fileconquer.backend.controller;

import java.util.Locale;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.multipart.MultipartFile;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class FileUploadController {

    private static final long MAX_FILE_SIZE = 20 * 1024 * 1024;

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
        "jpg", "jpeg", "png", "webp",
        "pdf", "doc", "docx",
        "xls", "xlsx", "csv", "zip"
    );

    @PostMapping("/api/files/upload")
    public ResponseEntity<String> uploadFile(
            @RequestParam("file") MultipartFile file) {

        if (file == null || file.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body("Error: Please select a file.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            return ResponseEntity
                    .status(HttpStatus.PAYLOAD_TOO_LARGE)
                    .body("Error: File size exceeds the 20 MB limit.");
        }

        String originalFilename = file.getOriginalFilename();

        if (originalFilename == null || originalFilename.isBlank()) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body("Error: Invalid filename.");
        }

        int dotIndex = originalFilename.lastIndexOf(".");

        if (dotIndex < 0 || dotIndex == originalFilename.length() - 1) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body("Error: File extension is missing.");
        }

        String extension = originalFilename
                .substring(dotIndex + 1)
                .toLowerCase(Locale.ROOT);

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            return ResponseEntity
                    .status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
                    .body("Error: This file type is not supported.");
        }

        return ResponseEntity
                .ok("File validated successfully: " + originalFilename);
    }
}
