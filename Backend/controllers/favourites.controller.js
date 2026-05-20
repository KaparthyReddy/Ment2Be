import User from '../models/user.model.js';

/**
 * POST /api/favourites/toggle/:mentorId
 * Idempotent toggle — adds if not present ($addToSet), removes if present ($pull).
 * Returns the new saved state and updated savedMentors list.
 */
export async function toggleFavourite(req, res) {
  try {
    const studentId = req.user.id;
    const { mentorId } = req.params;

    // Verify the target is actually a mentor
    const mentor = await User.findById(mentorId).select('role name');
    if (!mentor || mentor.role !== 'mentor') {
      return res.status(404).json({ success: false, message: 'Mentor not found' });
    }

    const student = await User.findById(studentId).select('savedMentors');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const alreadySaved = student.savedMentors.some(
      (id) => id.toString() === mentorId
    );

    if (alreadySaved) {
      // Remove — $pull is atomic, no duplicate concern
      await User.findByIdAndUpdate(studentId, { $pull: { savedMentors: mentorId } });
    } else {
      // Add — $addToSet prevents duplicates at DB level
      await User.findByIdAndUpdate(studentId, { $addToSet: { savedMentors: mentorId } });
    }

    return res.status(200).json({
      success: true,
      saved: !alreadySaved,
      message: alreadySaved ? 'Mentor removed from favourites' : 'Mentor saved to favourites',
    });
  } catch (error) {
    console.error('[favourites] toggle error:', error);
    return res.status(500).json({ success: false, message: 'Failed to toggle favourite' });
  }
}

/**
 * GET /api/favourites
 * Returns the full populated list of saved mentors for the logged-in student.
 */
export async function getSavedMentors(req, res) {
  try {
    const student = await User.findById(req.user.id)
      .select('savedMentors')
      .populate({
        path: 'savedMentors',
        select: 'name email profilePicture bio skills hourlyRate karmaPoints',
      });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    return res.status(200).json({
      success: true,
      savedMentors: student.savedMentors,
    });
  } catch (error) {
    console.error('[favourites] getSavedMentors error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch saved mentors' });
  }
}

/**
 * GET /api/favourites/check/:mentorId
 * Returns whether the logged-in student has saved a specific mentor.
 * Used by MentorCard to initialise the heart icon state.
 */
export async function checkFavourite(req, res) {
  try {
    const student = await User.findById(req.user.id).select('savedMentors');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const saved = student.savedMentors.some(
      (id) => id.toString() === req.params.mentorId
    );

    return res.status(200).json({ success: true, saved });
  } catch (error) {
    console.error('[favourites] checkFavourite error:', error);
    return res.status(500).json({ success: false, message: 'Failed to check favourite' });
  }
}