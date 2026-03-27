import { Stack } from "@mui/material";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const MainPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/convert-moka-to-esb");
  }, []);

  return <Stack direction="column" position="relative"></Stack>;
};

export default MainPage;
