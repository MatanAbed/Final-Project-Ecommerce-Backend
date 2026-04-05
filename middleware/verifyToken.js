const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) 
{
    //  חיפוש הטוקן בתוך העוגיות של המשתמש
    const token = req.cookies.token;

    //  אם המשתמש לא שלח טוקן (לא מחובר) -> זורקים אותו החוצה
    if (!token) 
    {
        return res.status(401).send('Access Denied. Please login first.');
    }

    try 
    {
        //  אימות הטוקן בעזרת המפתח הסודי שלנו מה-.env
        const verified = jwt.verify(token, process.env.SECRET_KEY);
        
        //  שומרים את פרטי המשתמש (כמו ה-ID והתפקיד שלו) בתוך הבקשה
        req.user = verified;
        
        // הכל תקין! נותנים לו לעבור לנתיב שהוא ביקש
        next();
    } 
    catch (err) 
    {
        // אם הטוקן מזויף או פג תוקף
        res.status(400).send('Invalid Token.');
    }

}

// ייצוא הפונקציה כדי שנוכל להשתמש בה בקבצים אחרים
module.exports = verifyToken;