import React from "react";
import { Box, Button, Card, CardContent, Typography } from "@mui/material";

export default function BloodBank() {
  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
        Blood Bank
      </Typography>

      <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
        <CardContent>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Use this as the hyperlink feature (external blood bank availability page).
          </Typography>

          <Button
            variant="contained"
            href="https://www.eraktkosh.in/"
            target="_blank"
            rel="noreferrer"
          >
            Open Blood Bank Portal
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
