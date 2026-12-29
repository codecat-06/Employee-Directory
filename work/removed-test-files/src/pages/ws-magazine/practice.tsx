import { color } from "framer-motion";

export default function Dummy() {

  // ==========================================
  // PLACE 1: JAVASCRIPT / TYPESCRIPT LOGIC
  // ==========================================

  const age = 10;
  let ageMessage = "";
  if (age < 18) {
    ageMessage = "Minor";
  }

  const num = 24;
  let numMessage = "";
  if (num % 2 === 0) {
    numMessage = `${num} is an even number`;
  }
  else {
    numMessage = `${num} is an odd number`;
  }

  const marks = 93;
  let grade = "";
  if (marks < 40) {
    grade = "F";
  }
  else if (marks >= 40 && marks < 50) {
    grade = "E";
  }
   else if (marks >= 50 && marks < 60) {
    grade = "D";
  }
   else if (marks >= 60 && marks < 70) {
    grade = "C";
  }
   else if (marks >= 70 && marks < 80) {
    grade = "B";
  }
   else if (marks >= 80 && marks < 90) {
    grade = "A";
  }
  else {
    grade = "O";
  }

  const driverAge = 22;
  const license = true;
  let driverMessage = "";
  if(age >= 18) {
    if (license) {
      driverMessage = "You can drive.";
    }
    else {
      driverMessage = "You cannot drive.";
    }
  }
  else {
    driverMessage = "You are not illegible to drive.";
  }

  const day : number = 3;
  let dayMessage = "";
  switch (day) {
    case 1:
      dayMessage = "Sunday";
      break;
    case 2:
      dayMessage = "Monday";
      break;
    case 3: 
      dayMessage = "Tuesday";
      break;
    case 4:
      dayMessage = "Wednesday";
      break;
    case 5: 
      dayMessage = "Thursday";
      break;
    case 6:
      dayMessage = "Friday";
      break;
    case 7: 
      dayMessage = "Saturday";
      break;
  }

  const numbers1 : number[] = [];
  for (let i = 1; i < 6; i++) {
    numbers1.push(i);
  }

  const numbers2 : number[] = [];
  let index2 = 1;
  while (index2 < 6) {
    numbers2.push(index2);
    index2++;
  }

  const numbers3 : number[] = [];
  let index3 = 1;
  do {
    numbers3.push(index3);
    index3++;
  } while (index3 < 6);

  const fruits = ["Kiwi", "Strawberry", "Cherry", "Mango", "Peach"];

  const categ = {
    Bedroom : "Bed",
    LivingRoom : "Sofa",
    GamingRoom : "Bean Bag",
    DiningRoom : "Table",
    Kitchen : "Cabinet"
  };

  const matrix = [
  [24, 12, 4],
  [17, 4, 98],
  [20, 4, 69],
  [24, 1, 64]
];

  const colors = ["Pink", "Blue", "Yellow", "Red", "White"];

  const names: string[] = ["Varima", "Bhavya", "Anupama", "Anadi"];

  const details = ["L-Shaped Sofa", 69000, "10-day delivery", 3500];

  const articleDetails: [number, string] = [
  1,
  "Editor's Pick by Gauri Khan",
];

  const text = "Wooden Street Office";
  const upperCase = text.toUpperCase();
  const lowerCase = text.toLowerCase();
  const length = text.length;
  const slicedText = text.slice(7, 13);
  const replacedText = text.replace("Office", "Furniture");

  return (
    <div className="container-fluid p-8">

      <h1 className="font-playfair text-3xl mb-6">
        Next.js Practice Space
      </h1>

      {/* ==========================================
          PLACE 2: JSX PRACTICE SPACE
          ========================================== */}

      <div className="border border-gray-300 rounded-lg p-6 min-h-[400px]">

        {/* Write your practice JSX here */}
        <p>CONDITIONAL STATEMENTS</p>
        <p>IF</p>
        <p>{ageMessage}</p>
        <br></br><p>IF..ELSE</p>
        <p>{numMessage}</p>
        <br></br><p>IF..ELSE IF..ELSE</p>
        <p>Marks = {marks}</p>
        <p>Grade = {grade}</p>
        <br></br><p>SWITCH</p>
        <p>Day number = {day}</p>
        <p>Day name = {dayMessage}</p>
        <br></br><p>LOOP STATEMENTS</p>
        <p>FOR LOOP</p>
        <p>For array, {numbers1.join(", ")}</p>
        <br></br><p>WHILE LOOP</p>
        <p>While array, {numbers2.join(", ")}</p>
        <br></br><p>DO..WHILE LOOP</p>
        <p>Do..While array, {numbers3.join(", ")}</p>
        <br></br><p>ARRAYS</p>
        <p>Indexed array, <br></br> Fruit[0] = {fruits[0]}, Fruit[1] = {fruits[1]}, Fruit[2] = {fruits[2]}, Fruit[3] = {fruits[3]}, Fruit[4] = {fruits[4]}</p>
        <br></br><p>Associative array, <br></br>Bedroom : {categ.Bedroom} , Living Room :  {categ.LivingRoom} , Gaming Room : {categ.GamingRoom} , Dining Room : {categ.DiningRoom} , Kitchen : {categ.Kitchen}</p>
        <br></br><p>1D array, <br></br> Color[0] = {colors[0]}, Color[1] = {colors[1]}, Color[2] = {colors[2]}, Color[3] = {colors[3]}, Color[4] = {colors[4]}</p>
        <br></br><p>2D array,<br></br> {matrix[0][0]} {matrix[0][1]} {matrix[0][2]} <br></br> {matrix[1][0]} {matrix[1][1]} {matrix[1][2]} <br></br>{matrix[2][0]} {matrix[2][1]} {matrix[2][2]} <br></br>{matrix[3][0]} {matrix[3][1]} {matrix[3][2]}</p>
        <br></br><p>Homogenous array, <br></br> Names = {names[0]} , {names[1]} , {names[2]} , {names[3]}</p>
        <br></br><p>Homogenous array, <br></br> Details =  {details[0]} , {details[1]} , {details[2]} , {details[3]}</p>
        <br></br><p>Tuple, <br></br> Article Details =  {articleDetails[0]} , {articleDetails[1]}</p>
        <br></br><p>STRINGS</p>
        <p>Original string, <br></br>{text}</p>
        <br></br><p>Uppercase string, <br></br>{upperCase}</p>
        <br></br><p>Lowercase string, <br></br>{lowerCase}</p>
        <br></br><p>Length of string, <br></br>{length}</p>
        <br></br><p>Slice of string, <br></br>{slicedText}</p>
        <br></br><p>Replaced string, <br></br>{replacedText}</p>
      </div>

    </div>
  );
}