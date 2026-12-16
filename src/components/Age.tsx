import { useState, useEffect } from "react";

const BIRTH_MS = 1080550800000;
const YEAR_MS = 1000 * 60 * 60 * 24 * 365.25;

function yearsSinceBirth(now = Date.now()) {
  return (now - BIRTH_MS) / YEAR_MS;
}

const Age = () => {
  const [age, setAge] = useState(() => yearsSinceBirth().toFixed(2));

  useEffect(() => {
    const tick = () => setAge(yearsSinceBirth().toFixed(2));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <time dateTime={age} title="Age in years">
      {age} y/o
    </time>
  );
};

export default Age;
