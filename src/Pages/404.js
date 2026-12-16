import React, { useEffect } from "react";
import { useNavigate } from "react-router";
import useWindowDimensions from "../components/dimensions";

export default function NotFound() {
  useEffect(function () {
    window.scrollTo(0, 0);
  }, []);

  const navigate = useNavigate();

  const { width, height } = useWindowDimensions();

  useEffect(() => {
    if (width > height) navigate("/");
  }, [width, height]); // eslint-disable-line

  return (
    <div
      style={{
        color: "#2c0c49",
        height: "80vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <h1>:(</h1>
      <h2>Device Resolution not compatible for this app ..!</h2>
    </div>
  );
}
