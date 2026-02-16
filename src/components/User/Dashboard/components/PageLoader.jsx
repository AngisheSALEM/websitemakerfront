import React from "react";
import SkeletonLoader from "../../../common/SkeletonLoader";

const PageLoader = ({ visible }) => {
  if (!visible) return null;

  return <SkeletonLoader type="dashboard" message="Chargement du dashboard..." />;
};

export default PageLoader;