import { useState, useEffect } from "react";
import { User, Mail, MessageSquare, Settings, Shield, LogOut, X, Camera } from "lucide-react";
import { Button } from "../../shared/components/ui/button";
import { StarRating } from "../review/StarRating";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { userService, UserProfile, reviewService, Review } from "../../shared/services/services";
import { toast } from "sonner";

export function ProfilePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Edit Profile State ---
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editImage, setEditImage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user) { 
      setLoading(false); 
      return; 
    }
    
    setLoading(true);
    Promise.all([
      userService.getProfile(user.id).catch(err => {
        console.error("Failed to load user profile stats:", err);
        return null; 
      }),
      reviewService.getByUser(user.id).catch(err => {
        console.error("Failed to load user reviews:", err);
        return { reviews: [] }; 
      }),
    ])
      .then(([profileData, reviewData]) => {
        if (profileData) setProfile(profileData);
        if (reviewData?.reviews) setReviews(reviewData.reviews);
      })
      .finally(() => setLoading(false));
  }, [isAuthenticated, user]);

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full text-center">
          <User size={64} className="mx-auto mb-4 text-gray-300" />
          <h2 className="text-2xl font-bold mb-2">Sign In Required</h2>
          <p className="text-gray-600 mb-6">
            Please sign in to view your profile and manage your account.
          </p>
          <div className="flex gap-3">
            <Link to="/login" className="flex-1">
              <Button className="w-full">Sign In</Button>
            </Link>
            <Link to="/register" className="flex-1">
              <Button variant="outline" className="w-full">Create Account</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // --- Edit Profile Handlers ---
  const handleOpenEdit = () => {
    setEditName(profile?.fullName ?? user.fullName);
    setEditImage(profile?.profileImage ?? "");
    setIsEditing(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    setIsSaving(true);
    try {
      const updatedProfile = await userService.updateProfile(user.id, {
        fullName: editName,
        profileImage: editImage, // Sends the image URL to the backend
      });
      setProfile(updatedProfile);
      setIsEditing(false);
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Update failed:", error);
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const displayName = profile?.fullName ?? user.fullName;
  const memberSince = profile?.joinDate
    ? new Date(profile.joinDate).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "—";

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-6 relative">
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
        
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            
            {/* Avatar Display - Now supports images */}
            {profile?.profileImage ? (
              <img 
                src={profile.profileImage} 
                alt={displayName} 
                className="w-24 h-24 rounded-full object-cover border-4 border-orange-100 flex-shrink-0"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center text-3xl font-bold border-4 border-orange-100 flex-shrink-0">
                {displayName ? displayName.charAt(0).toUpperCase() : "U"}
              </div>
            )}

            <div className="flex-1 text-center md:text-left">
              <h1 className="text-2xl font-bold mb-2">{displayName}</h1>
              <div className="flex items-center justify-center md:justify-start gap-2 text-gray-600 mb-4">
                <Mail size={16} />
                <span>{user.email}</span>
              </div>
              <div className="flex flex-wrap gap-6 justify-center md:justify-start">
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {loading ? "—" : profile?.favoriteCount ?? 0}
                  </div>
                  <div className="text-sm text-gray-600">Favorites</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {loading ? "—" : profile?.reviewCount ?? 0}
                  </div>
                  <div className="text-sm text-gray-600">Reviews</div>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleOpenEdit}>
                <Settings size={16} className="mr-2" />
                Edit Profile
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut size={16} className="mr-2" />
                Logout
              </Button>
            </div>
          </div>

          {user.role === "ADMIN" && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <Link to="/admin">
                <Button variant="outline" className="w-full md:w-auto">
                  <Shield size={16} className="mr-2" />
                  Admin Dashboard
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="bg-orange-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <MessageSquare className="text-orange-600" size={24} />
            </div>
            <h3 className="font-semibold mb-1">Total Reviews</h3>
            <p className="text-gray-600">{loading ? "—" : `${profile?.reviewCount ?? 0} written`}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <User className="text-green-600" size={24} />
            </div>
            <h3 className="font-semibold mb-1">Member Since</h3>
            <p className="text-gray-600">{loading ? "—" : memberSince}</p>
          </div>
        </div>

        {/* Recent Reviews (Unchanged) */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-6">Your Recent Reviews</h2>
          {loading && (
            <div className="space-y-4">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          )}
          {!loading && reviews.length > 0 && (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-200 pb-6 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">Review</h3>
                    <StarRating rating={review.rating} size={16} />
                  </div>
                  <p className="text-gray-700 mb-2">{review.comment}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString("en-US", {
                      year: "numeric", month: "long", day: "numeric",
                    })}
                  </p>
                </div>
              ))}
            </div>
          )}
          {!loading && reviews.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <MessageSquare size={48} className="mx-auto mb-4 text-gray-300" />
              <p>You haven't written any reviews yet</p>
              <Link to="/explore">
                <Button className="mt-4">Explore Restaurants</Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* --- Edit Profile Modal --- */}
      {isEditing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold">Edit Profile</h2>
              <button onClick={() => setIsEditing(false)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
              {/* Profile Image Input */}
              <div>
                <label className="block text-sm font-semibold mb-2">Profile Image URL</label>
                <div className="flex gap-2">
                  <div className="relative w-12 h-12 flex-shrink-0 bg-gray-100 rounded-full overflow-hidden border">
                    {editImage ? (
                      <img src={editImage} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="absolute inset-0 m-auto text-gray-400" size={20} />
                    )}
                  </div>
                  <input
                    type="url"
                    value={editImage}
                    onChange={(e) => setEditImage(e.target.value)}
                    placeholder="https://example.com/your-photo.jpg"
                    className="flex-1 border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {/* Name Input */}
              <div>
                <label className="block text-sm font-semibold mb-2">Display Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              {/* Email Input (Locked) */}
              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-500">Email Address (Read-only)</label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full border rounded-md px-3 py-2 bg-gray-100 text-gray-500 cursor-not-allowed"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}