const FLOW = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered'];

const StatusTracker = ({ status }) => {
  if (status === 'Cancelled') {
    return <div className="status-badge status-Cancelled">Cancelled</div>;
  }

  const currentIndex = FLOW.indexOf(status);

  return (
    <div className="tracker">
      {FLOW.map((step, i) => (
        <div key={step} className={`tracker-step ${i < currentIndex ? 'done' : ''} ${i === currentIndex ? 'active done' : ''}`}>
          <div className="dot">{i <= currentIndex ? '✓' : i + 1}</div>
          <div className="label">{step}</div>
        </div>
      ))}
    </div>
  );
};

export default StatusTracker;
