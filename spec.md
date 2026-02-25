# Specification

## Summary
**Goal:** Enhance the Admin panel's Product Form to support image upload from file and camera capture, in addition to the existing manual URL input.

**Planned changes:**
- Replace the plain image URL text input in `ProductForm.tsx` with a combined image input supporting three methods: manual URL entry, file upload (image/* file picker), and camera capture (`capture='environment'`)
- When a file or captured photo is selected, encode it as a base64 data URL and store it in the product's `imageUrl` field
- Display a live thumbnail preview below the input whenever an image is selected, captured, or a URL is entered

**User-visible outcome:** Admins can now add product images by typing a URL, uploading an image file from their device, or capturing a photo with the device camera directly from the product add/edit form, with an immediate preview shown before saving.
