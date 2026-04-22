import { useEffect, useState } from 'react'
import { usePut, usePost } from '../hooks/useApi'

function Profile({ user, onUpdateUser }) {
  const buildProfileFormData = (currentUser) => ({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    location: currentUser?.location || 'Tunis, Tunisie',
    gender: currentUser?.gender || '',
    date_of_birth: currentUser?.date_of_birth || '',
    medical_history: currentUser?.medical_history || '',
  })

  const tunisianLocations = [
    'Tunis, Tunisie',
    'Ariana, Tunisie',
    'Ben Arous, Tunisie',
    'Manouba, Tunisie',
    'Sfax, Tunisie',
    'Sousse, Tunisie',
    'Kairouan, Tunisie',
    'Bizerte, Tunisie',
    'Nabeul, Tunisie',
    'Gabes, Tunisie',
    'Monastir, Tunisie',
    'Medenine, Tunisie',
    'Kasserine, Tunisie',
    'Gafsa, Tunisie',
    'Jendouba, Tunisie',
    'Beja, Tunisie',
    'Zaghouan, Tunisie',
    'Siliana, Tunisie',
    'Tozeur, Tunisie',
    'Kebili, Tunisie',
  ]

  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState(buildProfileFormData(user))
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  })
  const [showPasswordForm, setShowPasswordForm] = useState(false)

  const { execute: updateProfile, loading: updateLoading, error: updateError } = usePut('/users/profile')
  const { execute: changePassword, loading: passwordLoading, error: passwordError } = usePost('/users/change-password')
  const fieldsDisabled = !editMode || updateLoading

  useEffect(() => {
    setFormData(buildProfileFormData(user))
  }, [user])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    try {
      const nullableFields = new Set(['phone', 'location', 'gender', 'date_of_birth', 'medical_history'])
      const cleanedPayload = Object.entries(formData).reduce((payload, [key, value]) => {
        if (value === '' || value === null) {
          if (nullableFields.has(key)) {
            payload[key] = null
          }

          return payload
        }

        payload[key] = value
        return payload
      }, {})

      const response = await updateProfile(cleanedPayload)
      onUpdateUser(response.user)
      setEditMode(false)
    } catch (error) {
      console.error('Failed to update profile:', error)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    try {
      await changePassword(passwordForm)
      setPasswordForm({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
      })
      setShowPasswordForm(false)
      alert('Password changed successfully!')
    } catch (error) {
      console.error('Failed to change password:', error)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile Card */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Profile Settings</h2>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${editMode ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
            {editMode ? 'Mode edition actif' : 'Mode lecture'}
          </span>
        </div>

        {updateError && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-4">
            {updateError}
          </div>
        )}

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={fieldsDisabled}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              disabled={fieldsDisabled}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location (Tunisie)
            </label>
            <select
              name="location"
              value={formData.location}
              onChange={handleChange}
              disabled={fieldsDisabled}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {tunisianLocations.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Gender
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              disabled={fieldsDisabled}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date of Birth
            </label>
            <input
              type="date"
              name="date_of_birth"
              value={formData.date_of_birth}
              onChange={handleChange}
              disabled={fieldsDisabled}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Medical History
            </label>
            <textarea
              name="medical_history"
              value={formData.medical_history}
              onChange={handleChange}
              disabled={fieldsDisabled}
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter your medical history..."
            />
          </div>

          <div className="flex gap-2 pt-4">
            {editMode ? (
              <>
                <button
                  type="submit"
                  disabled={updateLoading}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
                >
                  {updateLoading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormData(buildProfileFormData(user))
                    setEditMode(false)
                  }}
                  className="bg-gray-300 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (!editMode) {
                    setFormData(buildProfileFormData(user))
                  }
                  setEditMode((prev) => !prev)
                }}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
              >
                {editMode ? 'Desactiver edition' : 'Edit Profile'}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Password Change Card */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Change Password</h2>

        {passwordError && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-4">
            {passwordError}
          </div>
        )}

        {showPasswordForm ? (
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                name="current_password"
                value={passwordForm.current_password}
                onChange={handlePasswordChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                name="new_password"
                value={passwordForm.new_password}
                onChange={handlePasswordChange}
                required
                minLength={8}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                name="new_password_confirmation"
                value={passwordForm.new_password_confirmation}
                onChange={handlePasswordChange}
                required
                minLength={8}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <button
                type="submit"
                disabled={passwordLoading}
                className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 disabled:bg-gray-400"
              >
                {passwordLoading ? 'Changing...' : 'Change Password'}
              </button>
              <button
                type="button"
                onClick={() => setShowPasswordForm(false)}
                className="bg-gray-300 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowPasswordForm(true)}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700"
          >
            Change Password
          </button>
        )}
      </div>
    </div>
  )
}

export default Profile
