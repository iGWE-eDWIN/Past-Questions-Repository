import { useState, useEffect } from 'react';
import { useAuth } from '../context/hooks/useAuth';

export default function ProfilePage() {
  const { userProfile } = useAuth();
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDownloads();
  }, []);

  const fetchDownloads = () => {
    try {
      const allDownloads = JSON.parse(localStorage.getItem('downloads')) || [];
      const allQuestions =
        JSON.parse(localStorage.getItem('past_questions')) || [];

      // Filter downloads for current user
      const userDownloads = allDownloads
        .filter((d) => d.user_id === userProfile?.id)
        .map((d) => {
          const question = allQuestions.find((q) => q.id === d.question_id);
          return {
            ...d,
            past_questions: question || null,
          };
        })
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      setDownloads(userDownloads);
    } catch (error) {
      console.error('Error loading downloads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRedownload = (fileUrl) => {
    window.open(fileUrl, '_blank');
  };

  return (
    <div className='profile-page'>
      <div className='profile-header'>
        <div className='profile-info'>
          <h1>{userProfile?.full_name || 'User'}</h1>
          <p>{userProfile?.email}</p>
          {userProfile?.is_admin && <span className='admin-badge'>Admin</span>}
        </div>
      </div>

      <div className='downloads-section'>
        <h2>Download History</h2>

        {loading ? (
          <div className='loading'>Loading your downloads...</div>
        ) : downloads.length === 0 ? (
          <div className='no-results'>
            <p>You haven't downloaded any past questions yet.</p>
          </div>
        ) : (
          <div className='downloads-list'>
            {downloads.map((download) => {
              const question = download.past_questions;
              if (!question) return null;

              return (
                <div key={download.question_id} className='download-item'>
                  <div className='download-info'>
                    <h3>{question.title}</h3>
                    <p className='course-info'>
                      <strong>{question.course_code}</strong> -{' '}
                      {question.course_name}
                    </p>

                    <div className='meta-info'>
                      <span>{question.department}</span>
                      <span>{question.year}</span>
                      <span>{question.semester} Semester</span>
                      <span>{question.file_type?.toUpperCase()}</span>
                    </div>

                    <p className='download-date'>
                      Downloaded:{' '}
                      {new Date(download.timestamp).toLocaleDateString()} at{' '}
                      {new Date(download.timestamp).toLocaleTimeString()}
                    </p>
                  </div>

                  <button
                    onClick={() => handleRedownload(question.file_url)}
                    className='btn-primary'
                  >
                    Download Again
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
