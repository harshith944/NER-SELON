import { useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import { SERVICE_CATEGORIES } from '../data/salonData';
import type { ReviewRecord, ServiceCategory } from '../types/salon';

interface ReviewsSectionProps {
  reviews: ReviewRecord[];
  user: User | null;
  onSignIn: () => Promise<void>;
  onSubmitReview: (data: {
    authorName: string;
    serviceCategory: ServiceCategory;
    rating: number;
    comment: string;
  }) => Promise<void>;
  onDeleteReview: (reviewId: string) => Promise<void>;
}

export function ReviewsSection({
  reviews,
  user,
  onSignIn,
  onSubmitReview,
  onDeleteReview,
}: ReviewsSectionProps) {
  const [showForm, setShowForm] = useState(false);
  const [authorName, setAuthorName] = useState(user?.displayName?.split(' ')[0] || '');
  const [category, setCategory] = useState<ServiceCategory>('Haircuts & Styling');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!user) {
      await onSignIn();
      return;
    }
    const cleanName = authorName.trim();
    const cleanComment = comment.trim();
    if (cleanName.length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (cleanComment.length < 10) {
      setError('Please share a brief review (at least 10 characters).');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmitReview({
        authorName: cleanName,
        serviceCategory: category,
        rating,
        comment: cleanComment,
      });
      setComment('');
      setRating(5);
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit review right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="reviews" className="bg-[#0C1311] py-16 sm:py-24 lg:py-32">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
          <div>
            <p className="rv-air font-display uppercase text-[11px] sm:text-[12px] font-bold tracking-[0.22em] text-[#D8BC82] mb-2.5 sm:mb-3">
              Guest Impressions
            </p>
            <h2 className="rv-left text-luminous font-display font-extrabold uppercase text-[clamp(1.85rem,6.6vw,3.1rem)] leading-[1.02] sm:leading-[0.98] tracking-[-0.02em] text-[#F7F3EA] text-balance cursor-default">
              Client reviews.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!authorName && user?.displayName) {
                setAuthorName(user.displayName);
              }
              setShowForm((prev) => !prev);
            }}
            className="rv-right self-start md:self-auto min-h-[44px] rounded-full px-6 py-2.5 border border-[#D8BC82]/50 text-[#F7F3EA] text-[13px] font-medium hover:bg-[#D8BC82] hover:text-[#0C1512] hover:border-[#D8BC82] hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-8px_rgba(216,188,130,0.45)] active:translate-y-0 transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showForm ? 'Close Form' : 'Write a Review'}
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-10 sm:mb-12 glass-panel rounded-[16px] p-5 sm:p-6 lg:p-8 max-w-2xl space-y-5 border-[#D8BC82]/40"
          >
            {!user ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-[14px] text-[#F7F3EA]/78">
                  Sign in with Google to publish a verified guest review.
                </p>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="pill-gold rounded-full px-6 py-2.5 text-[13px] font-semibold cursor-pointer shrink-0"
                >
                  Sign in with Google
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-medium text-[#D8BC82] mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="e.g. Riya Sharma"
                      className="w-full rounded-[10px] px-3.5 py-2.5 bg-[#0E1613] border border-[#D8BC82]/30 text-[16px] sm:text-[14px] text-[#F7F3EA] placeholder:text-[#F7F3EA]/35 focus:border-[#D8BC82]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#D8BC82] mb-1.5">
                      Service Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                      className="w-full rounded-[10px] px-3.5 py-2.5 bg-[#0E1613] border border-[#D8BC82]/30 text-[16px] sm:text-[14px] text-[#F7F3EA] focus:border-[#D8BC82]"
                    >
                      {SERVICE_CATEGORIES.map((c) => (
                        <option key={c} value={c} className="bg-[#15201C] text-[#F7F3EA]">
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#D8BC82] mb-1.5">
                    Rating
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`Rate ${value} out of 5 stars`}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            value <= rating
                              ? 'fill-[#D8BC82] text-[#D8BC82]'
                              : 'text-[#F7F3EA]/22'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="font-mono text-[13px] text-[#F7F3EA]/70 ml-1 tabular-nums">
                      {rating} / 5
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#D8BC82] mb-1.5">
                    Your Experience
                  </label>
                  <textarea
                    rows={3}
                    required
                    maxLength={360}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share how your appointment went..."
                    className="w-full rounded-[10px] px-3.5 py-2.5 bg-[#0E1613] border border-[#D8BC82]/30 text-[16px] sm:text-[14px] text-[#F7F3EA] placeholder:text-[#F7F3EA]/35 focus:border-[#D8BC82]"
                  />
                </div>

                {error && <p className="text-[13px] text-[#FF948A]">{error}</p>}

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 text-[13px] text-[#F7F3EA]/65 hover:text-[#F7F3EA] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="pill-gold rounded-full px-6 py-2.5 text-[13px] font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? 'Publishing...' : 'Publish Review'}
                  </button>
                </div>
              </>
            )}
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-7">
          {reviews.map((review, idx) => {
            const canDelete = Boolean(user && !review.isStatic && review.ownerId === user.uid);
            return (
              <article
                key={review.reviewId}
                style={{ transitionDelay: `${Math.min(idx * 90, 270)}ms` }}
                className="rv-card luxury-card glass-panel glass-panel-hover group rounded-[16px] p-5 sm:p-7 flex flex-col justify-between gap-5 sm:gap-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= review.rating
                              ? 'fill-[#D8BC82] text-[#D8BC82]'
                              : 'text-[#F7F3EA]/20'
                          }`}
                        />
                      ))}
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onDeleteReview(review.reviewId)}
                        aria-label="Delete your review"
                        className="text-[#F7F3EA]/50 hover:text-[#FF948A] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-[15px] text-[#F7F3EA]/85 group-hover:text-[#F7F3EA] transition-colors duration-300 leading-[1.68]">“{review.comment}”</p>
                </div>

                <div className="border-t border-[#D8BC82]/18 pt-4 text-[13px]">
                  <p className="text-luminous font-semibold text-[#F7F3EA]">{review.authorName}</p>
                  <p className="text-[#D8BC82] text-[12px] mt-0.5">
                    {review.serviceCategory}
                    {review.createdAtLabel ? ` · ${review.createdAtLabel}` : ''}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
