import { useState, useEffect } from 'react';
import { useAuth } from '../context/hooks/useAuth';

const QUESTIONS_KEY = 'past_questions';

export default function UserPage() {
  const { userProfile } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    department: '',
    year: '',
    semester: '',
  });

  // Load questions initially + update on localStorage changes
  useEffect(() => {
    const loadQuestions = () => {
      const stored = JSON.parse(localStorage.getItem(QUESTIONS_KEY)) || [];
      setQuestions(stored);
      setFilteredQuestions(stored);
      setLoading(false);
    };

    loadQuestions();
    window.addEventListener('storage', loadQuestions);

    return () => window.removeEventListener('storage', loadQuestions);
  }, []);

  useEffect(() => {
    filterQuestions();
  }, [searchTerm, filters, questions]);

  const filterQuestions = () => {
    let filtered = [...questions];

    if (searchTerm) {
      filtered = filtered.filter(
        (q) =>
          q.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          q.course_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          q.course_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filters.department) {
      filtered = filtered.filter(
        (q) => q.department?.toLowerCase() === filters.department.toLowerCase()
      );
    }

    if (filters.year) {
      filtered = filtered.filter(
        (q) => String(q.year) === String(filters.year)
      );
    }

    if (filters.semester) {
      filtered = filtered.filter((q) => q.semester === filters.semester);
    }

    setFilteredQuestions(filtered);
  };

  const handleDownload = (question) => {
    const downloads = JSON.parse(localStorage.getItem('downloads')) || [];
    const newDownload = {
      user_id: userProfile?.id || 'guest',
      question_id: question.id,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem(
      'downloads',
      JSON.stringify([...downloads, newDownload])
    );
    // window.open(question.file_url, '_blank');

    try {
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

  const departments = [...new Set(questions.map((q) => q.department))];
  const years = [...new Set(questions.map((q) => q.year))].sort(
    (a, b) => b - a
  );

  return (
    <div className='user-page'>
      <div className='page-header'>
        <h1>Past Questions Repository</h1>
        <p>Browse and download past examination questions</p>
      </div>

      <div className='filters-section'>
        <div className='search-bar'>
          <input
            type='text'
            placeholder='Search by title, course code, or course name...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className='filters'>
          <select
            value={filters.department}
            onChange={(e) =>
              setFilters({ ...filters, department: e.target.value })
            }
          >
            <option value=''>All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={filters.year}
            onChange={(e) => setFilters({ ...filters, year: e.target.value })}
          >
            <option value=''>All Years</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          <select
            value={filters.semester}
            onChange={(e) =>
              setFilters({ ...filters, semester: e.target.value })
            }
          >
            <option value=''>All Semesters</option>
            <option value='First'>First Semester</option>
            <option value='Second'>Second Semester</option>
          </select>

          <button
            onClick={() => {
              setSearchTerm('');
              setFilters({ department: '', year: '', semester: '' });
            }}
            className='btn-secondary'
          >
            Clear Filters
          </button>
        </div>
      </div>

      {loading ? (
        <div className='loading'>Loading past questions...</div>
      ) : (
        <div className='questions-grid'>
          {filteredQuestions.length === 0 ? (
            <div className='no-results'>
              <p>No past questions found.</p>
            </div>
          ) : (
            filteredQuestions.map((question) => (
              <div key={question.id} className='question-card'>
                <div className='card-header'>
                  <h3>{question.title}</h3>
                  <span className='badge'>
                    {question.file_type?.toUpperCase() || 'PDF'}
                  </span>
                </div>

                <div className='card-content'>
                  <p className='course-info'>
                    <strong>{question.course_code}</strong>
                    <br />
                    {question.course_name}
                  </p>
                  <div className='meta-info'>
                    <span>{question.department}</span>
                    <span>{question.year}</span>
                    <span>{question.semester} Semester</span>
                  </div>
                  <p className='file-size'>
                    Size: {(question.file_size / 1024).toFixed(2)} KB
                  </p>
                </div>

                <button
                  onClick={() => handleDownload(question)}
                  className='btn-primary download-btn'
                >
                  Download
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
