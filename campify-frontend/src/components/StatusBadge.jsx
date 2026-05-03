const colors = {
  // Requirement
  draft:       'bg-gray-100 text-gray-600',
  open:        'bg-green-100 text-green-700',
  reviewing:   'bg-yellow-100 text-yellow-700',
  closed:      'bg-red-100 text-red-600',
  cancelled:   'bg-red-100 text-red-600',
  // Proposal
  submitted:   'bg-blue-100 text-blue-700',
  shortlisted: 'bg-yellow-100 text-yellow-700',
  accepted:    'bg-green-100 text-green-700',
  rejected:    'bg-red-100 text-red-600',
  withdrawn:   'bg-gray-100 text-gray-600',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${colors[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  )
}