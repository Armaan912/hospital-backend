# Hospital API Guide

This guide explains how to use the Hospital API with all the CRUD operations and image handling capabilities.

## Database Schema

The Hospital model includes the following fields:

### Basic Information
- `name` (String, required): Hospital name
- `location` (Object): Contains city, state, country
- `rating` (Number): Internal rating
- `googleReviewsRating` (Number): Google review stars

### Size and Capacity
- `sizeAndCapacity` (Object):
  - `operationTheatres` (Number): Number of operation theatres
  - `icus` (Number): Number of ICUs
  - `patientBeds` (Number): Number of patient beds

### Hospital Details
- `clinicType` (String): Private/Government/etc.
- `typeOfCare` (String): Primary/Secondary/Tertiary
- `ageGroup` (String): All Ages/Pediatrics/Adults
- `about` (String): Hospital description
- `primaryFocus` (String): Primary focus area

### Departments and Doctors
- `departments` (Array): Each department contains:
  - `name` (String): Department name
  - `doctors` (Array): Each doctor contains:
    - `name` (String): Doctor's name
    - `specialties` (Array): Array of specialties
- `totalDoctors` (Number): Total count of doctors (auto-calculated)

### Images
- `mainImage` (String): Main hospital image path
- `gallery` (Array): Array of gallery image paths

## API Endpoints

### 1. List Hospitals
```
GET /api/hospitals
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `search` (optional): Search term
- `city` (optional): Filter by city
- `state` (optional): Filter by state
- `country` (optional): Filter by country
- `clinicType` (optional): Filter by clinic type
- `typeOfCare` (optional): Filter by type of care
- `sort_column` (optional): Sort column (default: createdAt)
- `sort_direction` (optional): Sort direction (asc/desc, default: asc)

**Example:**
```
GET /api/hospitals?search=cardiology&city=Mumbai&page=1&limit=5
```

### 2. Get Hospital by ID
```
GET /api/hospitals/:id
```

### 3. Create Hospital
```
POST /api/hospitals
Content-Type: multipart/form-data
```

**Form Data:**
- `name` (required): Hospital name
- `location` (JSON string): `{"city": "Mumbai", "state": "Maharashtra", "country": "India"}`
- `rating`: Internal rating (1-5)
- `googleReviewsRating`: Google rating (1-5)
- `sizeAndCapacity` (JSON string): `{"operationTheatres": 5, "icus": 10, "patientBeds": 200}`
- `clinicType`: Private/Government/etc.
- `typeOfCare`: Primary/Secondary/Tertiary
- `ageGroup`: All Ages/Pediatrics/Adults
- `about`: Hospital description
- `primaryFocus`: Primary focus area
- `departments` (JSON string): Array of departments with doctors
- `mainImage`: Main hospital image file

**Example departments JSON:**
```json
[
  {
    "name": "Cardiology",
    "doctors": [
      {
        "name": "Prof. Dr. med. Frank Tacke",
        "specialties": ["internal medicine", "gastroenterology", "hepatology", "endocrinology", "diabetology", "infectious disease"]
      },
      {
        "name": "Dr. Sarah Johnson",
        "specialties": ["cardiology", "interventional cardiology"]
      }
    ]
  },
  {
    "name": "Neurology",
    "doctors": [
      {
        "name": "Dr. Michael Chen",
        "specialties": ["neurology", "stroke medicine", "epilepsy"]
      }
    ]
  }
]
```

### 4. Update Hospital
```
PUT /api/hospitals/:id
Content-Type: multipart/form-data
```

Same form data as create, all fields optional.

### 5. Delete Hospital
```
DELETE /api/hospitals/:id
```

### 6. Upload Gallery Images
```
POST /api/hospitals/:id/gallery
Content-Type: multipart/form-data
```

**Form Data:**
- `gallery`: Multiple image files (max 10)

### 7. Get Hospitals by Location
```
GET /api/hospitals/location?city=Mumbai&state=Maharashtra&country=India
```

### 8. Get Hospitals by Department
```
GET /api/hospitals/department?department=Cardiology
```

### 9. Get Hospitals by Specialty
```
GET /api/hospitals/specialty?specialty=cardiology
```

### 10. Get Hospital Statistics
```
GET /api/hospitals/stats
```

Returns:
- Total hospitals count
- Total doctors count
- Hospitals by type
- Hospitals by care level

## Example Usage

### Creating a Hospital with cURL

```bash
curl -X POST http://localhost:5000/api/hospitals \
  -F "name=Apollo Hospital" \
  -F "location={\"city\": \"Mumbai\", \"state\": \"Maharashtra\", \"country\": \"India\"}" \
  -F "rating=4.5" \
  -F "googleReviewsRating=4.2" \
  -F "sizeAndCapacity={\"operationTheatres\": 8, \"icus\": 15, \"patientBeds\": 300}" \
  -F "clinicType=Private" \
  -F "typeOfCare=Tertiary" \
  -F "ageGroup=All Ages" \
  -F "about=Leading multi-specialty hospital in Mumbai" \
  -F "primaryFocus=Cardiology and Neurology" \
  -F "departments=[{\"name\": \"Cardiology\", \"doctors\": [{\"name\": \"Dr. Rajesh Kumar\", \"specialties\": [\"cardiology\", \"interventional cardiology\"]}]}]" \
  -F "mainImage=@hospital-main.jpg"
```

### Uploading Gallery Images

```bash
curl -X POST http://localhost:5000/api/hospitals/64a1b2c3d4e5f6789012345/gallery \
  -F "gallery=@image1.jpg" \
  -F "gallery=@image2.jpg" \
  -F "gallery=@image3.jpg"
```

## Response Format

All responses follow this format:

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful",
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```

## Error Handling

Error responses follow this format:

```json
{
  "success": false,
  "error": "Error message"
}
```

## Image Storage

- Main images are stored in `/uploads/hospitals/`
- Gallery images are stored in `/uploads/hospitals/gallery/`
- Images are automatically resized and optimized
- Supported formats: JPEG, PNG, WebP
- Maximum file size: 5MB per image
