package com.tripmate.document.service;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.UUID;

@Service
@ConditionalOnProperty(prefix = "app.document", name = "storage", havingValue = "db")
public class DatabaseDocumentStorageService implements DocumentStorageService {
    private final JdbcTemplate jdbcTemplate;

    public DatabaseDocumentStorageService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public String store(MultipartFile file) {
        try {
            String storageKey = UUID.randomUUID() + extension(file.getOriginalFilename());
            jdbcTemplate.update(
                    "INSERT INTO document_blobs (storage_key, content) VALUES (?, ?)",
                    storageKey,
                    file.getBytes()
            );
            return storageKey;
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to read the uploaded file");
        }
    }

    @Override
    public Resource load(String storageKey) {
        try {
            byte[] content = jdbcTemplate.queryForObject(
                    "SELECT content FROM document_blobs WHERE storage_key = ?",
                    byte[].class,
                    storageKey
            );
            return new ByteArrayResource(content);
        } catch (EmptyResultDataAccessException exception) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Stored document file not found");
        }
    }

    @Override
    public void delete(String storageKey) {
        jdbcTemplate.update("DELETE FROM document_blobs WHERE storage_key = ?", storageKey);
    }

    private String extension(String originalName) {
        if (originalName == null) {
            return "";
        }
        int dotIndex = originalName.lastIndexOf('.');
        if (dotIndex < 0) {
            return "";
        }
        return originalName.substring(dotIndex).replaceAll("[^A-Za-z0-9]", "");
    }
}