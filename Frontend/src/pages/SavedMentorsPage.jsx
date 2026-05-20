import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AiFillHeart } from 'react-icons/ai';
import { FiHeart } from 'react-icons/fi';
import Navbar from '../components/StudentDashboard/Navbar';

const SavedMentorsPage = () => {
  const navigate = useNavigate();
  const [savedMentors, setSavedMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSaved = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { navigate('/login'); return; }

        const res = await fetch('http://localhost:4000/api/favourites', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) {
          setSavedMentors(data.savedMentors);
        } else {
          setError('Failed to load saved mentors');
        }
      } catch (e) {
        setError('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchSaved();
  }, [navigate]);

  const handleUnsave = async (mentorId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(
        `http://localhost:4000/api/favourites/toggle/${mentorId}`,
        { method: 'POST', headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      if (data.success && !data.saved) {
        setSavedMentors((prev) => prev.filter((m) => m._id !== mentorId));
      }
    } catch (e) {
      console.error('Unsave error:', e);
    }
  };

  const getInitials = (name) =>
    name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2) : '??';

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <AiFillHeart className="text-red-500" size={28} />
          <h1 className="text-2xl font-bold">Saved Mentors</h1>
          <span className="text-gray-400 text-sm">({savedMentors.length})</span>
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-white"></div>
          </div>
        )}

        {error && (
          <div className="text-center py-20 text-red-400">{error}</div>
        )}

        {!loading && !error && savedMentors.length === 0 && (
          <div className="text-center py-20">
            <FiHeart className="mx-auto text-gray-600 mb-4" size={48} />
            <p className="text-gray-400 text-lg">No saved mentors yet.</p>
            <p className="text-gray-500 text-sm mt-2">
              Tap the heart icon on any mentor card to save them here.
            </p>
            <button
              onClick={() => navigate('/explore')}
              className="mt-6 px-6 py-2 bg-white text-black rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              Explore Mentors
            </button>
          </div>
        )}

        {!loading && !error && savedMentors.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedMentors.map((mentor) => (
              <div
                key={mentor._id}
                className="bg-[#121212] rounded-lg border border-gray-700 p-5 hover:border-gray-500 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="h-14 w-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {mentor.profilePicture ? (
                      <img
                        src={mentor.profilePicture}
                        alt={mentor.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-white font-bold text-lg">
                        {getInitials(mentor.name)}
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-white font-semibold">{mentor.name}</h3>
                        <p className="text-gray-400 text-sm">{mentor.bio?.substring(0, 80)}{mentor.bio?.length > 80 ? '...' : ''}</p>
                      </div>
                      <button
                        onClick={() => handleUnsave(mentor._id)}
                        className="p-1.5 rounded-full hover:bg-gray-700 transition-colors ml-2 flex-shrink-0"
                        title="Remove from favourites"
                      >
                        <AiFillHeart className="text-red-500" size={20} />
                      </button>
                    </div>

                    {/* Skills */}
                    {mentor.skills?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {mentor.skills.slice(0, 4).map((skill, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 bg-[#535353] text-white text-xs rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => navigate(`/mentor-profile?mentorId=${mentor._id}&mentor=${encodeURIComponent(mentor.name)}`)}
                        className="px-3 py-1 bg-white text-black text-xs font-medium rounded hover:bg-gray-200 transition-colors"
                      >
                        View Profile
                      </button>
                      <button
                        onClick={() => navigate(`/book-session?mentorId=${mentor._id}`)}
                        className="px-3 py-1 bg-[#535353] text-white text-xs font-medium rounded hover:bg-[#6b7280] transition-colors"
                      >
                        Book Session
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedMentorsPage;