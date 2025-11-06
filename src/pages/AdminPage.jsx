import { useState, useEffect } from 'react';
import { useAuth } from '../context/hooks/useAuth';

const QUESTIONS_KEY = 'past_questions'; // unified key for both admin & users

export default function AdminPage() {
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    title: '',
    courseCode: '',
    courseName: '',
    year: new Date().getFullYear(),
    semester: 'First',
    department: '',
    file: null,
  });

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = () => {
    const stored = localStorage.getItem(QUESTIONS_KEY);
    const data = stored ? JSON.parse(stored) : [];
    setQuestions(data);
  };

  const saveQuestions = (data) => {
    localStorage.setItem(QUESTIONS_KEY, JSON.stringify(data));
    setQuestions(data);
    window.dispatchEvent(new Event('storage')); // notify other tabs/pages
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setFormData((prev) => ({ ...prev, file }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    const { file } = formData;
    if (!file) {
      setMessage({ type: 'error', text: 'Please select a file' });
      setLoading(false);
      return;
    }

    const reader = new FileReader();
    const fileExt = file.name.split('.').pop();

    reader.onloadend = () => {
      const base64Data = reader.result;
      const newQuestion = {
        id: Date.now().toString(),
        title: formData.title,
        course_code: formData.courseCode,
        course_name: formData.courseName,
        year: parseInt(formData.year),
        semester: formData.semester,
        department: formData.department,
        file_url: base64Data,
        file_name: file.name,
        file_type: fileExt,
        file_size: file.size,
        uploaded_by: userProfile?.id || 'admin',
        created_at: new Date().toISOString(),
      };

      const updated = [newQuestion, ...questions];
      saveQuestions(updated);

      setMessage({
        type: 'success',
        text: 'Past question uploaded successfully!',
      });
      setFormData({
        title: '',
        courseCode: '',
        courseName: '',
        year: new Date().getFullYear(),
        semester: 'First',
        department: '',
        file: null,
      });

      setShowForm(false);
      setLoading(false);
    };

    reader.readAsDataURL(file);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Are you sure you want to delete this past question?'))
      return;

    const updated = questions.filter((q) => q.id !== id);
    saveQuestions(updated);

    setMessage({
      type: 'success',
      text: 'Past question deleted successfully!',
    });
  };

  // const downloadFile = (question) => {
  //   const link = document.createElement('a');
  //   link.href = question.file_url;
  //   link.download = question.file_name || `document.${question.file_type}`;
  //   link.click();
  // };

  const downloadFile = (question) => {
    try {
      // Convert Base64 string to a Blob
      const byteString = atob(question.file_url.split(',')[1]);
      const mimeString = question.file_url
        .split(',')[0]
        .split(':')[1]
        .split(';')[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      const blob = new Blob([ab], { type: mimeString });
      const blobUrl = URL.createObjectURL(blob);

      // Create temporary download link
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = question.file_name || `document.${question.file_type}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Error downloading file:', err);
      alert('Failed to download file.');
    }
  };

  return (
    <div className='admin-page'>
      <div className='admin-header'>
        <h1>Admin Dashboard</h1>
        <button onClick={() => setShowForm(!showForm)} className='btn-primary'>
          {showForm ? 'Cancel' : 'Upload New Question'}
        </button>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>{message.text}</div>
      )}

      {showForm && (
        <div className='upload-form-container'>
          <h2>Upload Past Question</h2>
          <form onSubmit={handleSubmit} className='upload-form'>
            <div className='form-row'>
              <div className='form-group'>
                <label htmlFor='title'>Title</label>
                <input
                  id='title'
                  type='text'
                  name='title'
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  placeholder='e.g., Final Exam 2023'
                />
              </div>

              <div className='form-group'>
                <label htmlFor='courseCode'>Course Code</label>
                <input
                  id='courseCode'
                  type='text'
                  name='courseCode'
                  value={formData.courseCode}
                  onChange={handleInputChange}
                  required
                  placeholder='e.g., CSC 101'
                />
              </div>
            </div>

            <div className='form-group'>
              <label htmlFor='courseName'>Course Name</label>
              <input
                id='courseName'
                type='text'
                name='courseName'
                value={formData.courseName}
                onChange={handleInputChange}
                required
                placeholder='e.g., Introduction to Computer Science'
              />
            </div>

            <div className='form-row'>
              <div className='form-group'>
                <label htmlFor='year'>Year</label>
                <input
                  id='year'
                  type='number'
                  name='year'
                  value={formData.year}
                  onChange={handleInputChange}
                  required
                  min='2000'
                  max='2100'
                />
              </div>

              <div className='form-group'>
                <label htmlFor='semester'>Semester</label>
                <select
                  id='semester'
                  name='semester'
                  value={formData.semester}
                  onChange={handleInputChange}
                  required
                >
                  <option value='First'>First Semester</option>
                  <option value='Second'>Second Semester</option>
                </select>
              </div>
            </div>

            <div className='form-group'>
              <label htmlFor='department'>Department</label>
              <input
                id='department'
                type='text'
                name='department'
                value={formData.department}
                onChange={handleInputChange}
                required
                placeholder='e.g., Computer Science'
              />
            </div>

            <div className='form-group'>
              <label htmlFor='file'>Upload File (PDF, DOC, JPG, PNG)</label>
              <input
                id='file'
                type='file'
                onChange={handleFileChange}
                accept='.pdf,.doc,.docx,.jpg,.jpeg,.png'
                required
              />
            </div>

            <button type='submit' disabled={loading} className='btn-primary'>
              {loading ? 'Uploading...' : 'Upload Question'}
            </button>
          </form>
        </div>
      )}

      <div className='questions-list'>
        <h2>Uploaded Past Questions ({questions.length})</h2>
        <div className='questions-grid'>
          {questions.map((q) => (
            <div key={q.id} className='question-card'>
              <h3>{q.title}</h3>
              <p>
                <strong>Course:</strong> {q.course_code} - {q.course_name}
              </p>
              <p>
                <strong>Year:</strong> {q.year}
              </p>
              <p>
                <strong>Semester:</strong> {q.semester}
              </p>
              <p>
                <strong>Department:</strong> {q.department}
              </p>
              <p>
                <strong>File Type:</strong> {q.file_type.toUpperCase()}
              </p>
              <p>
                <strong>Size:</strong> {(q.file_size / 1024).toFixed(2)} KB
              </p>
              <div className='card-actions'>
                <button onClick={() => downloadFile(q)} className='btn-primary'>
                  Download
                </button>
                <button
                  onClick={() => handleDelete(q.id)}
                  className='btn-danger'
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
