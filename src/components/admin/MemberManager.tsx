import { useState } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Mail,
  Phone,
  Calendar,
  Award,
  Dumbbell,
} from 'lucide-react';
import { User, MembershipType, GymSettings } from '../../types';
import { GymStorage } from '../../services/storage';

interface MemberManagerProps {
  users: User[];
  settings: GymSettings;
  onRefresh: () => void;
}

export function MemberManager({ users, settings, onRefresh }: MemberManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [membershipType, setMembershipType] = useState<MembershipType>('Monthly Pass');
  const [assignedCoachId, setAssignedCoachId] = useState<string>('');
  const [age, setAge] = useState<number>(25);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [heightCm, setHeightCm] = useState<number>(175);
  const [weightKg, setWeightKg] = useState<number>(72);
  const [emergencyContact, setEmergencyContact] = useState('');
  const [notes, setNotes] = useState('');

  const coaches = GymStorage.getCoaches();
  const members = users.filter((u) => u.role === 'member');

  const filteredMembers = members.filter(
    (m) =>
      m.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.phone.includes(searchQuery)
  );

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;

    let fee = 45;
    if (membershipType === 'Annual VIP') fee = 380;
    else if (membershipType === 'Student Pass') fee = 35;
    else if (membershipType === 'Day Pass') fee = 10;

    const selectedCoach = coaches.find((c) => c.id === assignedCoachId);

    GymStorage.registerUser({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || '+1 (555) 000-0000',
      role: 'member',
      membershipType,
      membershipStatus: 'Paid',
      feeAmount: fee,
      balanceDue: 0,
      age,
      gender,
      heightCm,
      weightKg,
      emergencyContact: emergencyContact.trim(),
      notes: notes.trim(),
      assignedCoachId: selectedCoach?.id,
      assignedCoachName: selectedCoach?.fullName,
    });

    setIsAddModalOpen(false);
    setFullName('');
    setEmail('');
    setPhone('');
    setAssignedCoachId('');
    setEmergencyContact('');
    setNotes('');
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Top Bar with Search & Actions */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-xs">
        <div className="relative min-w-[280px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by member name, email or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-black"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-black hover:bg-slate-800 rounded-lg transition-colors shadow-xs"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Member</span>
          </button>
        </div>
      </div>

      {/* Members Grid / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMembers.map((member) => (
          <div
            key={member.id}
            className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between hover:border-slate-300 transition-colors space-y-4 shadow-xs"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 leading-tight">{member.fullName}</h4>
                  <span className="text-[11px] font-mono font-medium text-slate-500">{member.membershipType}</span>
                </div>
              </div>

              <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{member.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{member.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Valid until {member.expiryDate}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-800 font-mono text-[11px] pt-1">
                  <Award className="w-3.5 h-3.5 text-slate-600" />
                  <span>Loyalty Points: <strong>{member.loyaltyPoints || 0} pts</strong></span>
                </div>
                <div className="flex items-center gap-2 text-slate-800 text-[11px] pt-1">
                  <Dumbbell className="w-3.5 h-3.5 text-amber-600" />
                  <span>
                    Coach: <strong className={member.assignedCoachName ? 'text-slate-900' : 'text-slate-400'}>{member.assignedCoachName || 'Self-Guided'}</strong>
                  </span>
                </div>
                {member.emergencyContact && (
                  <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-100">
                    Emergency: {member.emergencyContact}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-mono text-[11px]">ID: {member.id}</span>
              <span className="text-[11px] text-slate-500 font-mono">
                Joined: {member.joinDate}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-900 mb-1">Add New Gym Member</h3>
            <p className="text-xs text-slate-500 mb-4">
              Register an athlete with instant membership pass and health record profile.
            </p>

            <form onSubmit={handleCreateMember} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jason Thorne"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="jason@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Mobile Phone *</label>
                  <input
                    type="tel"
                    placeholder="+1 (555) 392-1920"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Membership Tier</label>
                  <select
                    value={membershipType}
                    onChange={(e) => setMembershipType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-black"
                  >
                    <option value="Monthly Pass">Monthly Member</option>
                    <option value="Student Pass">Student Member</option>
                    <option value="Annual VIP">VIP Member</option>
                    <option value="Day Pass">Day Pass Guest</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Assigned Coach (Optional)</label>
                <select
                  value={assignedCoachId}
                  onChange={(e) => setAssignedCoachId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-black"
                >
                  <option value="">None / Self-Guided (No Coach)</option>
                  {coaches.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName} {c.specialization ? `(${c.specialization})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Age</label>
                  <input
                    type="number"
                    min="14"
                    max="90"
                    value={age}
                    onChange={(e) => setAge(parseInt(e.target.value) || 20)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Height (cm)</label>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(parseFloat(e.target.value) || 170)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={weightKg}
                    onChange={(e) => setWeightKg(parseFloat(e.target.value) || 70)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Emergency Contact (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Spouse / Parent +1 555-000-0000"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold text-white bg-black hover:bg-slate-800 rounded-lg shadow-xs"
                >
                  Create & Activate Pass
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
