import React from 'react';
import type { ComplaintPriority, ComplaintStatus } from '../../types/civic';

interface StatusBadgeProps {
  status: ComplaintStatus;
  showDot?: boolean;
  labelOverride?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  showDot = true,
  labelOverride,
}) => {
  let wrapper = 'bg-secondary-container text-on-secondary-container';
  let dot = 'bg-secondary';

  if (status === 'Resolved' || status === 'Closed') {
    wrapper = 'bg-accent-container text-on-accent-container';
    dot = 'bg-accent';
  } else if (status === 'Pending' || status === 'Under Verification' || status === 'Verified' || status === 'Assigned') {
    wrapper = 'bg-warning-container text-on-warning-container';
    dot = 'bg-warning';
  } else if (status === 'Rejected') {
    wrapper = 'bg-error-container text-on-error-container';
    dot = 'bg-error';
  }

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${wrapper}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${dot}`} aria-hidden="true" />}
      <span>{labelOverride || status}</span>
    </span>
  );
};

interface PriorityBadgeProps {
  priority: ComplaintPriority;
  labelOverride?: string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, labelOverride }) => {
  let wrapper = 'bg-secondary-container text-on-secondary-container';
  if (priority === 'Critical') {
    wrapper = 'bg-error-container text-on-error-container';
  } else if (priority === 'High') {
    wrapper = 'bg-warning-container text-on-warning-container';
  } else if (priority === 'Low') {
    wrapper = 'bg-surface-container text-on-surface-variant';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${wrapper}`}
    >
      {labelOverride || priority}
    </span>
  );
};
