import { Link } from "react-router-dom";
import "./About.css";

function About() {
  return (
    <div className="about-navbar">
      <main className="about-container">
        <header className="about-header">
          <span className="about-badge">✪ Helping Reduce Food Waste ✪</span>
          <h1 className="about-title">Wanna Know Something <span>About Us</span></h1>
        </header>

        <section className="about-section" aria-label="About RescueMeal">
          <figure className="about-image">
            <img
              src="https://t3.ftcdn.net/jpg/03/19/40/54/360_F_319405443_lnH13ovYQLkC4ELcX9awjrkDAuZBiRPK.jpg"
              alt="Illustration representing food sharing and community support"
              loading="lazy"
              decoding="async"
            />
          </figure>
          <div className="about-text">
            <p>
              RescueMeal connects restaurants, NGOs, and volunteers to safely
              distribute surplus food, reduce food waste, and provide meals to
              people in need. Our mission is to build a sustainable cycle of
              sharing and caring. Every rescued meal not only fills a stomach
              but also spreads hope, dignity, and compassion. By joining hands,
              we create stronger communities where resources are valued and
              lives are uplifted. Whether you are a donor, volunteer, or someone
              in need — RescueMeal is here to connect you.
            </p>
          </div>
        </section>

        <section className="about-actions" aria-labelledby="about-actions-title">
          <h2 id="about-actions-title">Be part of the change</h2>
          <p>Help us make surplus food useful to the people who need it most.</p>
          <nav className="about-action-links" aria-label="About page actions">
            <Link to="/campaigns">Explore Campaigns</Link>
            <Link to="/contact">Contact Our Team</Link>
          </nav>
        </section>
      </main>
    </div>
  );
}

export default About;
