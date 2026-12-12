CREATE TABLE document_blobs (
    storage_key VARCHAR(100) NOT NULL,
    content BYTEA NOT NULL,
    CONSTRAINT pk_document_blobs PRIMARY KEY (storage_key)
);