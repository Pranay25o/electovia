const Footer = () => {
  return (
    <footer className="bg-secondary text-white py-6 mt-10">
      <div className="container mx-auto px-4 text-center">
        <p>&copy; {new Date().getFullYear()} Electovia. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;