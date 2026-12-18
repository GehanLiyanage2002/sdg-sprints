import { useState, useEffect, useRef } from 'react';

const GOOGLE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwMffePlMJ8I-pSq20W8sItOkKqMrVb-F5qqRUnVVDGeWk_bbC4ukr6h4FgrZZBg8Nr/exec';
const GOOGLE_DRIVE_FOLDER_ID = '1SvhDvXV4TxdeT7Qj1uHo0C-zkZ2KzxfV';

// Portal opens tomorrow (Dec 19, 2026) at 11:59 PM (+05:30)
// and closes automatically 1 month later (Jan 19, 2027) at 11:59 PM (+05:30)
const PORTAL_OPEN_DATE = new Date('2026-12-19T23:59:00+05:30');
const PORTAL_CLOSE_DATE = new Date('2027-01-19T23:59:00+05:30');

const ALLOWED_TEAMS = [
  { teamName: 'Fade', email: 'mohanuvaram123@gmail.com' },
  { teamName: 'Legacy Aurora', email: 'shanaya.shanu004@gmail.com' },
  { teamName: 'Team Zentix', email: 'nhmhasara@gmail.com' },
  { teamName: 'Zeus', email: 'thamelsamith@gmail.com' },
  { teamName: 'Ideonix', email: 'dasununimail@gmail.com' },
  { teamName: 'Knurdz', email: 'sadeepahearth@gmail.com' },
  { teamName: 'PixelPioneers', email: 'kajanika955@gmail.com' },
  { teamName: 'Empty Plate', email: 'chathuminivishmi@gmail.com' },
  { teamName: 'SYNTHEX6', email: 'sankhakuruppu@gmail.com' },
  { teamName: 'Team Sustera', email: 'ushanchathushka2002@gmail.com' },
];

const calcTimeLeft = (distance) => {
  if (distance <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    days: Math.floor(distance / (1000 * 60 * 60 * 24)),
    hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((distance % (1000 * 60)) / 1000),
  };
};

const getPortalSnapshot = () => {
  const now = Date.now();
  const openMs = PORTAL_OPEN_DATE.getTime();
  const closeMs = PORTAL_CLOSE_DATE.getTime();

  if (now < openMs) {
    return {
      status: 'upcoming',
      timeLeft: calcTimeLeft(openMs - now),
    };
  }
  if (now <= closeMs) {
    return {
      status: 'open',
      timeLeft: calcTimeLeft(closeMs - now),
    };
  }
  return {
    status: 'closed',
    timeLeft: { days: 0, hours: 0, minutes: 0, seconds: 0 },
  };
};

const isPdfFile = (fileObj) => {
  if (!fileObj) return false;
  const nameMatches = fileObj.name.toLowerCase().endsWith('.pdf');
  const typeMatches = fileObj.type === 'application/pdf';
  return nameMatches && (typeMatches || fileObj.type === '');
};

const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

function CountdownBlock({ value, label }) {
  return (
    <div className="flex flex-col items-center justify-center bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/10 rounded-2xl w-16 h-16 sm:w-20 sm:h-20 shadow-inner">
      <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tabular-nums">
        {value.toString().padStart(2, '0')}
      </span>
      <span className="text-[10px] sm:text-xs font-bold text-slate-500 dark:text-rose-200/60 uppercase tracking-widest mt-1">
        {label}
      </span>
    </div>
  );
}

export default function SubmissionPage() {
  const formRef = useRef(null);
  const fileInputRef = useRef(null);

  const [portalState, setPortalState] = useState(getPortalSnapshot);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [email, setEmail] = useState('');
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submittedTeamName, setSubmittedTeamName] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setPortalState(getPortalSnapshot());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const normalizedEmail = email.trim().toLowerCase();
  const teamEntry = ALLOWED_TEAMS.find((t) => t.teamName === selectedTeam);
  const isVerifiedLeader = Boolean(
    teamEntry && normalizedEmail && teamEntry.email.toLowerCase() === normalizedEmail
  );

  const validateAndSetFile = (selectedFile) => {
    setSubmitError('');
    if (!selectedFile) return;

    if (!isPdfFile(selectedFile)) {
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSubmitError(
        'Invalid file format. Only PDF (.pdf) files are accepted for the Prototype Development Phase.'
      );
      return;
    }

    setFile(selectedFile);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const toBase64 = (fileObj) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(fileObj);
      reader.onload = () => {
        let encoded = reader.result.toString().replace(/^data:(.*,)?/, '');
        if (encoded.length % 4 > 0) {
          encoded += '='.repeat(4 - (encoded.length % 4));
        }
        resolve(encoded);
      };
      reader.onerror = (error) => reject(error);
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const current = getPortalSnapshot();
    if (current.status === 'upcoming') {
      setSubmitError(
        'The Prototype Development Phase submission portal has not opened yet. It opens on December 19, 2026 at 11:59 PM.'
      );
      return;
    }

    if (current.status === 'closed') {
      setSubmitError('The Prototype Development Phase submission portal has closed.');
      return;
    }

    if (!selectedTeam) {
      setSubmitError('Please select your team name.');
      return;
    }

    if (!normalizedEmail) {
      setSubmitError('Please enter your Team Leader email address.');
      return;
    }

    const matchedTeam = ALLOWED_TEAMS.find((t) => t.teamName === selectedTeam);
    if (!matchedTeam) {
      setSubmitError(
        'Unauthorized: Only selected teams are allowed to submit for the Prototype Development Phase.'
      );
      return;
    }

    const emailBelongsToAnyTeam = ALLOWED_TEAMS.find(
      (t) => t.email.toLowerCase() === normalizedEmail
    );

    if (!emailBelongsToAnyTeam) {
      setSubmitError(
        'Unauthorized: Only registered team leaders of selected teams are allowed to submit.'
      );
      return;
    }

    if (matchedTeam.email.toLowerCase() !== normalizedEmail) {
      setSubmitError(
        `Email mismatch: The entered email does not match the registered Team Leader email for ${matchedTeam.teamName}.`
      );
      return;
    }

    if (!file) {
      setSubmitError('Please upload your Prototype Development Phase submission as a PDF file.');
      return;
    }

    if (!isPdfFile(file)) {
      setSubmitError(
        'Invalid file format. Only PDF (.pdf) files are accepted for the Prototype Development Phase.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const base64Data = await toBase64(file);
      const safeFileName = file.name
        .toLowerCase()
        .startsWith(matchedTeam.teamName.toLowerCase())
        ? file.name
        : `${matchedTeam.teamName} - ${file.name}`;

      const payload = {
        folderId: GOOGLE_DRIVE_FOLDER_ID,
        teamName: matchedTeam.teamName,
        leaderEmail: normalizedEmail,
        fileName: safeFileName,
        mimeType: 'application/pdf',
        base64: base64Data,
      };

      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (result.status === 'success') {
        setSubmittedTeamName(matchedTeam.teamName);
        setSubmitSuccess(true);
      } else {
        setSubmitError(result.message || 'Upload failed. Please try again.');
      }
    } catch {
      setSubmitError('Failed to submit. Please check your internet connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value.toLowerCase());
    if (submitError) setSubmitError('');
  };

  const handleTeamChange = (e) => {
    setSelectedTeam(e.target.value);
    if (submitError) setSubmitError('');
  };

  const handleReset = () => {
    setSubmitSuccess(false);
    setSubmittedTeamName('');
    setSelectedTeam('');
    setEmail('');
    setFile(null);
    setSubmitError('');
    if (formRef.current) formRef.current.reset();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="pt-28 pb-16 min-h-screen relative bg-slate-50/50 dark:bg-[#0f0205]">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-rose-500/10 rounded-full blur-[120px] mix-blend-multiply dark:mix-blend-screen"></div>
        <div className="absolute bottom-[20%] left-[-10%] w-[800px] h-[800px] bg-pink-500/5 rounded-full blur-[120px] mix-blend-multiply dark:mix-blend-screen"></div>
      </div>

      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 mb-12 text-center animate-fade-in-down">
        <span className="inline-block px-4 py-1.5 rounded-full bg-white dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 font-bold text-sm tracking-widest uppercase mb-4 shadow-sm border border-slate-200 dark:border-rose-800/50">
          SDG Sprints 2026
        </span>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight drop-shadow-sm mb-4">
          Prototype{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-pink-500">
            Development Phase
          </span>
        </h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-lg">
          Submit your team&apos;s Prototype Development Phase documentation. Access is strictly
          limited to selected teams and their registered team leaders.
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {portalState.status === 'upcoming' ? (
          <div className="bg-white dark:bg-[#1a0408] border border-rose-200 dark:border-rose-900/50 rounded-3xl p-8 sm:p-14 shadow-2xl text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100/80 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-600/40 text-amber-800 dark:text-amber-300 text-xs font-bold tracking-widest uppercase mb-6">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              Portal Opening Soon
            </div>

            <div className="w-20 h-20 bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner ring-8 ring-rose-50 dark:ring-rose-900/20">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>

            <h3 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-white mb-3 tracking-tight">
              Portal Opens In
            </h3>
            <p className="text-base text-slate-600 dark:text-slate-300 max-w-lg mx-auto mb-8 leading-relaxed">
              The Prototype Development Phase submission portal opens on{' '}
              <strong className="text-slate-900 dark:text-white">
                December 19, 2026 at 11:59 PM (IST)
              </strong>{' '}
              and will remain open for one month until{' '}
              <strong className="text-slate-900 dark:text-white">
                January 19, 2027 at 11:59 PM (IST)
              </strong>
              .
            </p>

            {/* Countdown Timer */}
            <div className="flex justify-center gap-3 sm:gap-4 mb-10">
              <CountdownBlock value={portalState.timeLeft.days} label="Days" />
              <CountdownBlock value={portalState.timeLeft.hours} label="Hours" />
              <CountdownBlock value={portalState.timeLeft.minutes} label="Mins" />
              <CountdownBlock value={portalState.timeLeft.seconds} label="Secs" />
            </div>

            <div className="bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-2xl p-5 text-left max-w-xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-3">
                Submission Guidelines
              </p>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">•</span>
                  <span>
                    Accepted file format: <strong>PDF (.pdf) only</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">•</span>
                  <span>
                    Only <strong>registered team leaders</strong> of the 10 selected teams can
                    submit.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">•</span>
                  <span>
                    Portal closes automatically on <strong>January 19, 2027 at 11:59 PM</strong>.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        ) : portalState.status === 'closed' ? (
          <div className="bg-white dark:bg-[#1a0408] border border-rose-200 dark:border-rose-900/50 rounded-3xl p-10 sm:p-16 shadow-2xl text-center animate-fade-in">
            <div className="w-24 h-24 bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner ring-8 ring-rose-50 dark:ring-rose-900/20">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                ></path>
              </svg>
            </div>
            <h3 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-white mb-4 tracking-tight">
              Submissions Closed
            </h3>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-md mx-auto mb-4 leading-relaxed">
              The Prototype Development Phase submission portal closed automatically on{' '}
              <strong>January 19, 2027 at 11:59 PM (IST)</strong>. Thank you to all selected teams
              who submitted their prototypes!
            </p>
          </div>
        ) : submitSuccess ? (
          <div className="bg-white dark:bg-[#1a0408] border border-green-200 dark:border-green-900/50 rounded-3xl p-10 sm:p-16 shadow-2xl text-center animate-fade-in">
            <div className="w-24 h-24 bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner ring-8 ring-green-50 dark:ring-green-900/20">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  d="M5 13l4 4L19 7"
                ></path>
              </svg>
            </div>
            <h3 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-white mb-4 tracking-tight">
              Upload Successful!
            </h3>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-md mx-auto mb-8 leading-relaxed">
              Your Prototype Development Phase PDF submission for{' '}
              <strong className="text-slate-900 dark:text-white">{submittedTeamName}</strong> has
              been securely uploaded. Thank you!
            </p>
            <button
              onClick={handleReset}
              className="px-8 py-3 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold rounded-xl transition-colors"
            >
              Submit Updated PDF
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Live Closing Countdown Card */}
            <div className="bg-white dark:bg-[#1a0408] border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl text-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/80 dark:bg-emerald-900/30 border border-emerald-300 dark:border-emerald-600/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold tracking-widest uppercase mb-4">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Portal Open — Closes Automatically In
              </div>
              <div className="flex justify-center gap-3 sm:gap-4 mb-3">
                <CountdownBlock value={portalState.timeLeft.days} label="Days" />
                <CountdownBlock value={portalState.timeLeft.hours} label="Hours" />
                <CountdownBlock value={portalState.timeLeft.minutes} label="Mins" />
                <CountdownBlock value={portalState.timeLeft.seconds} label="Secs" />
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Deadline: <strong className="text-slate-700 dark:text-slate-200">January 19, 2027 at 11:59 PM (IST)</strong>
              </p>
            </div>

            {/* Submission Form Card */}
            <div className="bg-white dark:bg-[#1a0408] border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-10 shadow-xl">
              <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-900/50 rounded-2xl p-4 mb-8">
                <h3 className="text-sm font-bold text-rose-800 dark:text-rose-300 mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Important Notice
                </h3>
                <p className="text-sm text-rose-700 dark:text-rose-400">
                  This portal is strictly restricted to the <strong>selected teams</strong> and
                  their registered <strong>team leaders</strong> for the{' '}
                  <strong>Prototype Development Phase</strong>. Only <strong>PDF (.pdf)</strong>{' '}
                  files are accepted. The portal closes automatically on{' '}
                  <strong>January 19, 2027 at 11:59 PM (IST)</strong>.
                </p>
              </div>

              <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
                {/* Team Name Select */}
                <div>
                  <label
                    htmlFor="teamName"
                    className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2"
                  >
                    Team Name *
                  </label>
                  <select
                    id="teamName"
                    name="teamName"
                    required
                    value={selectedTeam}
                    onChange={handleTeamChange}
                    className={`w-full px-5 py-3.5 rounded-xl bg-slate-50 dark:bg-black/50 border ${
                      isVerifiedLeader
                        ? 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/50'
                        : 'border-slate-200 dark:border-white/10 focus:border-rose-500 focus:ring-rose-500/50'
                    } focus:bg-white dark:focus:bg-black/70 focus:ring-2 outline-none text-slate-900 dark:text-white transition-all shadow-sm font-sans`}
                  >
                    <option value="">-- Select your team --</option>
                    {ALLOWED_TEAMS.map((team) => (
                      <option key={team.teamName} value={team.teamName}>
                        {team.teamName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Team Leader Email Input */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2"
                  >
                    Team Leader Email Address *
                  </label>
                  <div className="relative">
                    <input
                      id="email"
                      name="email"
                      required
                      type="email"
                      value={email}
                      onChange={handleEmailChange}
                      dir="ltr"
                      autoComplete="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck="false"
                      style={{ textTransform: 'lowercase', textAlign: 'left' }}
                      className={`w-full pl-5 pr-28 py-3.5 rounded-xl bg-slate-50 dark:bg-black/50 border ${
                        isVerifiedLeader
                          ? 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/50'
                          : 'border-slate-200 dark:border-white/10 focus:border-rose-500 focus:ring-rose-500/50'
                      } focus:bg-white dark:focus:bg-black/70 focus:ring-2 outline-none dark:text-white transition-all shadow-sm placeholder:text-slate-400 font-sans`}
                      placeholder="leader@example.com"
                    />
                    {isVerifiedLeader && (
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500 animate-fade-in flex items-center gap-1">
                        <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline-block mr-1">
                          Verified
                        </span>
                        <svg
                          className="w-6 h-6 drop-shadow-sm"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="3"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    Must match the registered Team Leader email for the selected team.
                  </p>
                </div>

                {/* PDF Upload */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Upload Prototype Development Phase Document (PDF Only) *
                  </label>
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-xl transition-colors relative ${
                      isDragging
                        ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-900/20'
                        : 'border-slate-300 dark:border-white/20 hover:border-rose-400 dark:hover:border-rose-500 bg-slate-50 dark:bg-black/30'
                    }`}
                  >
                    <div className="space-y-1 text-center relative z-10">
                      <svg
                        className="mx-auto h-12 w-12 text-slate-400"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                      >
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="flex justify-center text-sm text-slate-600 dark:text-slate-400 mt-2">
                        <label
                          htmlFor="file-upload"
                          className="relative cursor-pointer bg-transparent rounded-md font-medium text-rose-600 dark:text-rose-400 hover:text-rose-500 focus-within:outline-none"
                        >
                          <span>Upload a PDF file</span>
                          <input
                            ref={fileInputRef}
                            id="file-upload"
                            name="file-upload"
                            type="file"
                            accept=".pdf,application/pdf"
                            className="sr-only"
                            onChange={handleFileChange}
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-slate-500">PDF (.pdf) format only</p>
                    </div>
                  </div>
                  {file && (
                    <div className="mt-3 flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/40">
                      <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium break-all">
                        Selected: {file.name} ({formatFileSize(file.size)})
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {submitError && (
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm font-bold rounded-xl border border-red-200 dark:border-red-900/50 flex items-start gap-3">
                    <svg
                      className="w-5 h-5 shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="break-words">{submitError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-xl text-white font-bold text-lg bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 focus:ring-4 focus:ring-rose-500/30 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Uploading PDF...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                        />
                      </svg>
                      Submit Prototype PDF
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
