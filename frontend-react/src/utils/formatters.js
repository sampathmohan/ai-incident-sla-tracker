export function formatTicketCode(id) {
  if (!id) return '#INC-000000';
  return `#INC-${id.slice(-6).toUpperCase()}`;
}

export function parseAssignedEngineer(assignedEngineerName) {
  if (!assignedEngineerName) {
    return { name: 'Unassigned', tier: null };
  }
  const match = assignedEngineerName.match(/^(.*?)\s*\((TIER_[12])\)\s*$/i);
  if (match) {
    return { name: match[1].trim(), tier: match[2].toUpperCase() };
  }
  return { name: assignedEngineerName, tier: null };
}

export function getInitials(name) {
  if (!name) return 'OP';
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function getRiskMeta(prob = 0) {
  const pct = Math.round((prob || 0) * 1000) / 10;
  if (pct >= 70) {
    return {
      pct,
      label: 'CRITICAL',
      textClass: 'text-red-400',
      barClass: 'bg-red-500',
      badgeClass: 'bg-red-500/10 text-red-400 border-red-500/25',
    };
  }
  if (pct >= 40) {
    return {
      pct,
      label: 'ELEVATED',
      textClass: 'text-amber-400',
      barClass: 'bg-amber-500',
      badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
    };
  }
  return {
    pct,
    label: 'NOMINAL',
    textClass: 'text-emerald-400',
    barClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
  };
}

export function formatDeadlineTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
