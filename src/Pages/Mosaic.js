import React, { useEffect, useRef, useState } from "react";
import { header } from "../Assets/images/index";
import useWindowDimensions from "../components/dimensions";
import { auth } from "../firebase.config";
import { signInWithEmailAndPassword } from "firebase/auth";
import { getDatabase, ref, onValue } from "firebase/database";
// import MosaicLoader from "../components/MosaicLoader";
import CustomMosaic from "../components/Mosaic";
// import tempImage from "../Assets/images/temp/1.jpeg";
import "../Assets/css2/style.css";
import { useLocation } from "react-router-dom";

// const tempImages = [
//   "https://cdn.pixabay.com/photo/2016/10/26/19/00/domain-names-1772243__340.jpg",
//   "https://cdn.pixabay.com/photo/2020/05/25/17/21/link-5219567__340.jpg",
//   "https://cdn.pixabay.com/photo/2018/04/26/16/31/marine-3352341__340.jpg",
//   "https://cdn.pixabay.com/photo/2016/03/08/20/03/flag-1244649__340.jpg",
//   "https://cdn.pixabay.com/photo/2018/04/26/16/39/beach-3352363__340.jpg",
// ];

export default function MosaicGallery() {
  const [images, setImages] = useState([]);
  const [newImage, setNewImage] = useState({});
  const [imageFrames, setImageFrames] = useState([]);
  const [isNewImageRefreshed, refreshNewImage] = useState(false);
  // const [loading, setLoading] = useState(true);
  // const [loader, setLoader] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(null);
  const randomRef = useRef(JSON.parse(localStorage.getItem("random") || "[]"));

  const newImageDimensionsRef = useRef({});
  const headerRef = useRef(null);
  const randomImageDimensionsRef = useRef({});
  // const [tempImagesIndex, setTempImagesIndex] = useState(0);
  const totalBlocksRef = useRef(10);

  const AllImages = useRef([]);
  const mosaicRef = useRef(null);
  const newImageRef = useRef({});
  const imagesRef = useRef([]);
  const newImagesRef = useRef([]);
  const newImageIntervalRef = useRef(null);
  const imageFramesRef = useRef(null);

  const { width, height } = useWindowDimensions();

  const { pathname } = useLocation();

  const randomImageIntervalRef = useRef(null);
  // const [OBJ, setOBJ] = useState({});

  function showAllImages(images) {
    let arr = [];
    let count = 0;
    for (let i = 0; i < images.length; i++) {
      arr[randomRef.current[i]] = images[count];
      if (++count === images.length) count = 0;
    }

    newImageRef.current = {};
    setNewImage(newImageRef.current);
    setImageFrames(arr);
    imageFramesRef.current = arr;
  }

  useEffect(() => {
    if (images.length) {
      showAllImages(images);
    }
  }, [images]); // eslint-disable-line

  function viewRandomImage() {
    let intervalCount = 0;
    let randomImageIndex = null;
    randomImageIntervalRef.current = setInterval(() => {
      if (++intervalCount === 120) {
        randomImageIndex = Math.floor(Math.random() * imagesRef.current.length);
        const ele =
          mosaicRef.current.firstChild.childNodes[
            randomRef.current[randomImageIndex]
          ];

        randomImageDimensionsRef.current = {
          height: ele?.style?.height,
          width: ele?.style?.width,
          left: ele?.style?.left,
          top: ele?.style?.top,
        };

        newImageRef.current = {
          image: imagesRef.current[randomImageIndex],
          ...randomImageDimensionsRef.current,
        };
        setNewImage(newImageRef.current);
        setImageFrames((prev) =>
          prev.map((image, index) =>
            index === randomRef.current[randomImageIndex] ? undefined : image
          )
        );
      }

      if (intervalCount === 121) handleSetRandomImage();

      if (intervalCount === 130) {
        newImageRef.current = {
          image: imagesRef.current[randomImageIndex],
          ...randomImageDimensionsRef.current,
        };
        setNewImage(newImageRef.current);
      }

      if (intervalCount === 132) {
        newImageRef.current = {};
        setNewImage(newImageRef.current);
        setImageFrames(imageFramesRef.current);
        intervalCount = 0;
      }
    }, 1000);
  }

  function handleSetNewImage() {
    newImageRef.current = {
      image: newImagesRef.current[0],
      ...newImageDimensionsRef.current,
    };
    setNewImage(newImageRef.current);
  }

  function handleSetRandomImage() {
    newImageRef.current = {
      ...newImageRef.current,
      width: 0,
    };
    setNewImage(newImageRef.current);
  }

  useEffect(() => {
    if (mosaicRef.current && headerHeight) {
      let orgStyle =
        mosaicRef.current.firstChild.childNodes[
          randomRef.current[images.length]
        ]?.style;

      newImageDimensionsRef.current = {
        height: orgStyle?.height,
        width: orgStyle?.width,
        left: orgStyle?.left,
        top: orgStyle?.top,
      };
      if (newImagesRef.current.length) {
        if (randomImageIntervalRef.current) {
          clearInterval(randomImageIntervalRef.current);
          randomImageIntervalRef.current = null;
          newImageRef.current = {};
          setNewImage(newImageRef.current);
        }
        newImageRef.current = {
          image: newImagesRef.current[0],
        };
        setNewImage(newImageRef.current);
        let intervalCount = 0;
        newImageIntervalRef.current = setInterval(() => {
          if (++intervalCount === 6) handleSetNewImage();

          if (intervalCount === 7) {
            setImages((prev) => [...prev, newImagesRef.current[0]]);
            imagesRef.current = [...imagesRef.current, newImagesRef.current[0]];
            AllImages.current = [...AllImages.current, newImagesRef.current[0]];
            newImageRef.current = {};
            setNewImage(newImageRef.current);
            newImagesRef.current.shift();
            clearInterval(newImageIntervalRef.current);
            newImageIntervalRef.current = null;
            if (!newImagesRef.current.length) viewRandomImage();
            else {
              refreshNewImage((prev) => !prev);
            }
          }
        }, 2500);
      }
    }
  }, [isNewImageRefreshed]); // eslint-disable-line

  function handleSetImages(object) {
    // setOBJ(object);
    let allImages = [];
    let prevImages = [];
    let newImages = newImagesRef.current;
    for (let key in object) {
      allImages.push(object[key].image_url);
    }
    if (newImagesRef.current && newImagesRef.current.length)
      AllImages.current = [...AllImages.current, ...newImagesRef.current];
    if (!AllImages.current.length && !images.length && allImages.length > 1) {
      showAllImages(allImages);
      setImages(allImages);
      imagesRef.current = allImages;
      AllImages.current = allImages;
    } else {
      for (let i = 0; i < allImages.length; i++) {
        let j = 0;
        for (j; j < AllImages.current.length; j++) {
          if (allImages[i] === AllImages.current[j]) {
            prevImages.push(AllImages.current[j]);
            break;
          }
        }
        if (j === AllImages.current.length) {
          newImages.push(allImages[i]);
        }
      }
      newImagesRef.current = newImages;
      AllImages.current = prevImages;
      if (!newImageIntervalRef.current) refreshNewImage((prev) => !prev);
    }
  }

  async function fetchData() {
    try {
      const res = await signInWithEmailAndPassword(
        auth,
        "anubhav@webcontxt.com",
        "anubhav@#123@"
      );
      if (res) {
        const db = getDatabase();
        const starCountRef = ref(db, "screen_list/");
        onValue(starCountRef, (snapshot) => {
          const res = snapshot.val();
          if (res) {
            let names = [];
            let res2 = {};
            let count = 0;
            for (let key in res) {
              if (count++ === totalBlocksRef.current) break;
              if (!names.includes(res[key]["name"])) {
                res2[key] = res[key];
                names.push(res[key]["name"]);
              }
            }
            handleSetImages(res2);
          }
        });
      }
    } catch (err) {
      throw err;
    }
  }

  useEffect(() => {
    if (!pathname.includes("static")) {
      fetchData();
      viewRandomImage();
    }
  }, []); // eslint-disable-line

  function handleMainBg(e) {
    if (e.target.naturalHeight !== 0) {
      setHeaderHeight(e.target.clientHeight);
      // let count = 0;
      // const loaderInterval = setInterval(() => {
      //   if (++count === 2) setLoader(true);
      //   else if (count === 3) {
      //     setLoading(false);
      //     clearInterval(loaderInterval);
      //   }
      // }, 1500);
    }
  }

  useEffect(() => {
    setHeaderHeight(headerRef.current?.clientHeight);
  }, [width, height, headerRef]);

  return (
    <>
      {/* <MosaicLoader loading={loading} loader={loader} /> */}
      <div
        ref={mosaicRef}
        className="parent-mosaic"
        style={{ top: headerHeight }}
      >
        {headerHeight ? (
          <CustomMosaic
            width={width}
            height={height - headerHeight}
            images={pathname.includes("static") ? null : imageFrames}
            randomRef={randomRef}
            newImage={newImage}
            totalBlocksRef={totalBlocksRef}
          />
        ) : null}
      </div>
      <div
        className="mainDiv"
        // onClick={() => {
        //   setTempImagesIndex((prev) => prev + 1);
        //   handleSetImages({
        //     ...OBJ,
        //     [`Ngsshjsdfdfsf${tempImagesIndex}`]: {
        //       image_url: tempImages[tempImagesIndex],
        //     },
        //   });
        // }}
      >
        <div className="diamond-bg">
          {/* <img
            src={MBG}
            alt=""
            onLoad={handleMainBg}
            height={height - headerHeight}
          /> */}
        </div>

        <div
          className="topPanel"
          style={headerHeight ? { height: headerHeight } : {}}
        >
          <img
            width="100%"
            onLoad={handleMainBg}
            ref={headerRef}
            alt="header"
            src={header}
          />
        </div>

        {/*<div className="leftPanel" style={{ width: (width * 27.5) / 100 }} />
        <div className="rightPanel" style={{ width: (width * 27.5) / 100 }} />
        <div className="bottomPanel" style={{ width: BGwidth }} /> */}
      </div>
    </>
  );
}
