import React,{useState} from 'react'
import axios from 'axios'
import { ProgressBar, Alert, Button, Form, Container, Row, Col, Card } from 'react-bootstrap'

export default function App() {
  const [file, setFile] = useState(null)
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [uploadedFile, setUploadedFile] = useState(null)

 const handleFileChange = (e) => {
    setFile(e.target.files[0])
    setProgress(0)
    setError('')
    setMessage('')
    setUploadedFile(null)
  }



   const handleUpload = async (e) => {
    e.preventDefault()

    if (!file) {
      setError('Please choose a file before uploading')
      return
    }

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await axios.post('http://localhost:4000/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          setProgress(percent)
        },
      })

      setMessage('✅ Upload successful!')
      setUploadedFile(res.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed')
      setMessage('')
    }
  }

  return (

     <Container className="py-5">
      <Row className="justify-content-md-center">
        <Col md={6}>
          <Card className="shadow-sm p-4">
            <h3 className="mb-3 text-center">Secure File Upload</h3>
            <Form onSubmit={handleUpload}>
              <Form.Group controlId="formFile" className="mb-3">
                <Form.Label>Select a file (PDF/JPG/PNG only)</Form.Label>
                <Form.Control type="file" onChange={handleFileChange} />
              </Form.Group>
              <Button variant="primary" type="submit" className="w-100">Upload</Button>
            </Form>

            {progress > 0 && (
              <div className="mt-3">
                <ProgressBar now={progress} label={`${progress}%`} />
              </div>
            )}

            {message && <Alert variant="success" className="mt-3">{message}</Alert>}
            {error && <Alert variant="danger" className="mt-3">{error}</Alert>}

            {uploadedFile && (
              <div className="mt-3">
                <h6>File Info:</h6>
                <pre>{JSON.stringify(uploadedFile, null, 2)}</pre>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </Container>
  )
}
