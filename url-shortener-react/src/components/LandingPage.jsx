import { Link, BarChart3, Shield, Zap, ArrowRight, Sparkles } from "lucide-react";
import { useStoreContext } from "../contextApi/Context";
import { useNavigate } from "react-router-dom";
// Simple Card component for demo
const Card = ({ title, desc, icon: Icon }) => (
  <div className="group relative bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200 hover:-translate-y-1">
    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
      <Icon className="w-6 h-6 text-white" />
    </div>
    <h3 className="text-xl font-semibold text-gray-800 mb-3">{title}</h3>
    <p className="text-gray-600 leading-relaxed">{desc}</p>
  </div>
);

const LandingPage = () => {
  const navigate=useNavigate();
  const dashBoardNavigateHandler = () => {
    navigate("/dashboard")
    console.log("Navigate to dashboard");
  };
  const { token } = useStoreContext();
  console.log(token,"token");
  
  const cardData = [
    {
      title: "Simple URL Shortening",
      desc: "Experience the ease of creating short, memorable URLs in just a few clicks. Our intuitive interface and quick setup process ensure you can start shortening URLs without any hassle.",
      icon: Link
    },
    {
      title: "Powerful Analytics",
      desc: "Gain insights into your link performance with our comprehensive analytics dashboard. Track clicks, geographical data, and referral sources to optimize your marketing strategies.",
      icon: BarChart3
    },
    {
      title: "Enhanced Security",
      desc: "Rest assured with our robust security measures. All shortened URLs are protected with advanced encryption, ensuring your data remains safe and secure.",
      icon: Shield
    },
    {
      title: "Fast and Reliable",
      desc: "Enjoy lightning-fast redirects and high uptime with our reliable infrastructure. Your shortened URLs will always be available and responsive, ensuring a seamless experience for your users.",
      icon: Zap
    }
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-white to-purple-50/30" />
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-gradient-to-r from-blue-200/20 to-purple-200/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-purple-200/20 to-pink-200/20 rounded-full blur-3xl animate-pulse delay-1000" />
      
      <div className="relative z-10 lg:px-14 sm:px-8 px-4">
        {/* Hero Section */}
        <div className="lg:flex-row flex-col lg:py-5 pt-16 lg:gap-16 gap-12 flex justify-between items-center">
          <div className="flex-1 space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-purple-100 border border-blue-200/50 rounded-full px-4 py-2 text-sm font-medium text-blue-700">
              <Sparkles className="w-4 h-4" />
              Trusted by 10,000+ users worldwide
            </div>

            <h1 className="font-bold font-roboto text-transparent bg-clip-text bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 md:text-6xl sm:text-5xl text-4xl md:leading-[70px] sm:leading-[55px] leading-12 lg:w-full md:w-[70%] w-full">
              Linklytics{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                Simplifies
              </span>{" "}
              URL Shortening For{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                Efficient
              </span>{" "}
              Sharing.
            </h1>

            <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">
              Linklytics streamlines the process of URL shortening, making sharing
              links effortless and efficient. With its user-friendly interface,
              Linklytics allows you to generate concise, easy-to-share URLs in
              seconds.
            </p>

            <div className="flex items-center gap-4 flex-wrap">
              <button
                onClick={dashBoardNavigateHandler}
                className="group relative bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-700 hover:via-purple-700 hover:to-blue-800 text-white rounded-xl px-8 py-4 font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden hover:scale-105 hover:-translate-y-0.5"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Manage Links
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </button>

              <button
                onClick={dashBoardNavigateHandler}
                className="group relative border-2 border-gradient-to-r border-blue-300 hover:border-blue-400 text-blue-700 hover:text-blue-800 rounded-xl px-8 py-4 font-semibold text-lg backdrop-blur-sm bg-white/50 hover:bg-white/70 transition-all duration-300 overflow-hidden hover:scale-105 hover:-translate-y-0.5"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Create Short Link
                  <Link className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300"/>
                </span>
              </button>
            </div>
          </div>

          <div className="flex-1 flex justify-center w-full">
            <div className="relative">
              {/* Decorative elements around image */}
              <div className="absolute -top-4 -left-4 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full animate-bounce delay-300" />
              <div className="absolute -bottom-4 -right-4 w-6 h-6 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full animate-bounce delay-700" />
              
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-200 to-purple-200 rounded-2xl blur-2xl opacity-20 group-hover:opacity-30 transition-opacity duration-300" />
                <div className="relative sm:w-[480px] w-[400px] h-[300px] bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl shadow-2xl group-hover:scale-105 transition-transform duration-500 flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-4 mx-auto shadow-lg">
                      <BarChart3 className="w-10 h-10 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">Dashboard Preview</h3>
                    <p className="text-gray-600">Analytics & Link Management</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="sm:pt-20 pt-12">
          <div className="text-center mb-16">
            <h2 className="text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 font-roboto font-bold lg:w-[60%] md:w-[70%] sm:w-[80%] mx-auto text-4xl md:text-5xl mb-4">
              Trusted by individuals and teams at the world's{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                best companies
              </span>
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Join thousands of professionals who rely on Linklytics for their URL management needs
            </p>
          </div>

          <div className="pt-4 pb-12 grid lg:gap-8 gap-6 xl:grid-cols-4 lg:grid-cols-3 sm:grid-cols-2 grid-cols-1">
            {cardData.map((card, index) => (
              <Card
                key={index}
                title={card.title}
                desc={card.desc}
                icon={card.icon}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;