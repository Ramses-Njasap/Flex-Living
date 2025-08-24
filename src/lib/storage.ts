export const storage = {
  // Get approved reviews from localStorage
  getApprovedReviews: (): Set<number> => {
    if (typeof window === 'undefined') return new Set();
    
    try {
      const stored = localStorage.getItem('approvedReviews');
      return new Set(stored ? JSON.parse(stored) : []);
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return new Set();
    }
  },

  // Save approved reviews to localStorage
  saveApprovedReviews: (approvedIds: Set<number>): void => {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem('approvedReviews', JSON.stringify(Array.from(approvedIds)));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  },

  // Toggle a review's approval status
  toggleReviewApproval: (id: number, currentlyApproved: boolean): Set<number> => {
    const approvedIds = storage.getApprovedReviews();
    
    if (currentlyApproved) {
      approvedIds.delete(id);
    } else {
      approvedIds.add(id);
    }
    
    storage.saveApprovedReviews(approvedIds);
    return approvedIds;
  }
};