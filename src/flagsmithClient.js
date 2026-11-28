import flagsmith from '@flagsmith/flagsmith';

export function getVisitorId() {
  let id = localStorage.getItem('watch_visitor_id');
  if (!id) {
    id = 'user_' + Math.random().toString(36).substring(2, 11);
    localStorage.setItem('watch_visitor_id', id);
  }
  return id;
}

export async function resetVisitorId() {
  await flagsmith.flushEvents();
  localStorage.removeItem('watch_visitor_id');
  window.location.reload();
}

export async function initFlagsmith() {
  const identity = getVisitorId();
  await flagsmith.init({
    environmentID: import.meta.env.VITE_FLAGSMITH_ENV_KEY,
    identity,
    enableEvents: true, // Required for Flagsmith Experimentation
  });

  // Evaluates the flag AND records the $flag_exposure event
  const expFlag = flagsmith.getExperimentFlag('customizer_flow');
  await flagsmith.flushEvents();

  return {
    identity,
    flow: expFlag?.value || 'all_in_one_studio',
  };
}

export async function trackAddToCart(flow, config) {
  flagsmith.trackEvent('add_to_cart_clicked', {
    metadata: {
      flow,
      dial: config.dial,
      strap: config.strap,
      caseFinish: config.caseFinish,
    },
  });
  await flagsmith.flushEvents();
}